import { ACCIONES, ESTADOS, REGLAS, ROLES, accionesPermitidas, type Accion, type Estado } from '@equinoccio/shared'
import { and, count, desc, eq, ilike, ne, or, type SQL } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import type { Deps, Env } from '../contexto.ts'
import { actividad, sesiones, solicitudes, usuarios } from '../db/schema.ts'
import { CONTRASENA_MIN, hashContrasena, verificarContrasena } from '../servicios/auth.ts'
import { rellenar } from '../servicios/correo.ts'
import { obtenerPlantilla } from '../servicios/plantillas.ts'
import { requiereSesion, soloDuena } from './sesion.ts'

const POR_PAGINA = 25

const esquemaAccion = z.object({
  accion: z.enum(ACCIONES),
  mensaje: z.string().trim().max(4000).optional().default(''),
})

const esquemaNuevoUsuario = z.object({
  nombre: z.string().trim().min(2, 'Escribe el nombre.').max(120),
  correo: z.string().trim().toLowerCase().pipe(z.email({ error: 'Correo no válido.' })),
  rol: z.enum(ROLES),
  contrasena: z.string().min(CONTRASENA_MIN, `Mínimo ${CONTRASENA_MIN} caracteres.`).max(200),
})

export function rutasAdmin(deps: Deps) {
  const app = new Hono<Env>()
  const ahora = deps.ahora ?? (() => new Date())
  app.use('*', requiereSesion(deps))

  // ---- Solicitudes
  app.get('/solicitudes', async (c) => {
    const estado = c.req.query('estado')
    const tipo = c.req.query('tipo')
    const q = c.req.query('q')?.trim()
    const pagina = Math.max(1, Number(c.req.query('pagina') ?? 1) || 1)

    const filtros: SQL[] = []
    if (estado && (ESTADOS as readonly string[]).includes(estado)) filtros.push(eq(solicitudes.estado, estado as Estado))
    else if (estado !== 'todas') filtros.push(ne(solicitudes.estado, 'archivada'))
    if (tipo === 'alquiler' || tipo === 'consulta') filtros.push(eq(solicitudes.tipo, tipo))
    if (q) {
      const p = `%${q.replace(/[%_\\]/g, (m) => '\\' + m)}%`
      filtros.push(or(ilike(solicitudes.nombre, p), ilike(solicitudes.correo, p), ilike(solicitudes.codigo, p))!)
    }
    const where = filtros.length ? and(...filtros) : undefined

    const [filas, [{ total }], conteos] = await Promise.all([
      deps.db
        .select({
          id: solicitudes.id,
          codigo: solicitudes.codigo,
          tipo: solicitudes.tipo,
          estado: solicitudes.estado,
          nombre: solicitudes.nombre,
          correo: solicitudes.correo,
          fecha: solicitudes.fecha,
          detalles: solicitudes.detalles,
          creadaEn: solicitudes.creadaEn,
        })
        .from(solicitudes)
        .where(where)
        .orderBy(desc(solicitudes.creadaEn), desc(solicitudes.id))
        .limit(POR_PAGINA)
        .offset((pagina - 1) * POR_PAGINA),
      deps.db.select({ total: count() }).from(solicitudes).where(where),
      deps.db.select({ estado: solicitudes.estado, n: count() }).from(solicitudes).groupBy(solicitudes.estado),
    ])
    return c.json({
      solicitudes: filas,
      total,
      pagina,
      paginas: Math.max(1, Math.ceil(total / POR_PAGINA)),
      conteos: Object.fromEntries(conteos.map((x) => [x.estado, x.n])),
    })
  })

  app.get('/solicitudes/:id', async (c) => {
    const id = Number(c.req.param('id'))
    const [s] = await deps.db.select().from(solicitudes).where(eq(solicitudes.id, id))
    if (!s) return c.json({ error: 'No encontramos esa solicitud.' }, 404)
    const historial = await deps.db
      .select({
        id: actividad.id,
        accion: actividad.accion,
        deEstado: actividad.deEstado,
        aEstado: actividad.aEstado,
        mensaje: actividad.mensaje,
        esInterna: actividad.esInterna,
        correoEnviado: actividad.correoEnviado,
        creadaEn: actividad.creadaEn,
        usuario: usuarios.nombre,
      })
      .from(actividad)
      .leftJoin(usuarios, eq(usuarios.id, actividad.usuarioId))
      .where(eq(actividad.solicitudId, id))
      .orderBy(actividad.creadaEn, actividad.id)
    return c.json({ solicitud: s, historial, acciones: accionesPermitidas(s.estado, c.get('usuario').rol) })
  })

  app.post('/solicitudes/:id/acciones', async (c) => {
    const id = Number(c.req.param('id'))
    const usuario = c.get('usuario')
    const r = esquemaAccion.safeParse(await c.req.json().catch(() => null))
    if (!r.success) return c.json({ error: 'Acción no válida.' }, 400)
    const { accion, mensaje } = r.data
    const regla = REGLAS[accion as Accion]

    if (!regla.roles.includes(usuario.rol)) return c.json({ error: 'Solo la dueña puede hacer esto.' }, 403)
    if ((regla.correo || accion === 'nota') && mensaje.length < 3) {
      return c.json({ error: accion === 'nota' ? 'Escribe la nota.' : 'Escribe el mensaje para la persona.' }, 422)
    }

    const resultado = await deps.db.transaction(async (tx) => {
      // Bloquea la fila para que dos personas no cambien el estado a la vez
      const [s] = await tx.select().from(solicitudes).where(eq(solicitudes.id, id)).for('update')
      if (!s) return { error: 'No encontramos esa solicitud.', status: 404 as const }
      if (!regla.desde.includes(s.estado)) {
        return { error: 'Esta acción ya no se puede hacer: la solicitud cambió de estado. Recarga la página.', status: 409 as const }
      }
      const nuevo = regla.hacia ?? s.estado
      if (regla.hacia) {
        const cierra = nuevo === 'aprobada' || nuevo === 'rechazada' || nuevo === 'archivada'
        await tx
          .update(solicitudes)
          .set({ estado: nuevo, actualizadaEn: ahora(), cerradaEn: cierra ? (s.cerradaEn ?? ahora()) : null })
          .where(eq(solicitudes.id, id))
      } else {
        await tx.update(solicitudes).set({ actualizadaEn: ahora() }).where(eq(solicitudes.id, id))
      }
      const [act] = await tx
        .insert(actividad)
        .values({
          solicitudId: id,
          usuarioId: usuario.id,
          accion,
          deEstado: regla.hacia ? s.estado : null,
          aEstado: regla.hacia,
          mensaje: mensaje || null,
          esInterna: accion === 'nota',
          correoEnviado: regla.correo ? false : null,
        })
        .returning({ id: actividad.id })
      return { s, nuevo, actividadId: act.id }
    })
    if ('error' in resultado) return c.json({ error: resultado.error }, resultado.status)

    let correoEnviado: boolean | null = null
    if (regla.correo) {
      const p = await obtenerPlantilla(deps.db, accion)
      const vars = { nombre: resultado.s.nombre, codigo: resultado.s.codigo, mensaje }
      try {
        await deps.correo.enviar({
          para: resultado.s.correo,
          asunto: rellenar(p!.asunto, vars),
          texto: rellenar(p!.cuerpo, vars),
          responderA: deps.config.correoAvisos,
        })
        correoEnviado = true
      } catch (e) {
        console.error(`[correo] fallo al enviar ${accion} de ${resultado.s.codigo}:`, e)
        correoEnviado = false
      }
      await deps.db.update(actividad).set({ correoEnviado }).where(eq(actividad.id, resultado.actividadId))
    }
    return c.json({ estado: resultado.nuevo, correoEnviado })
  })

  // ---- Cuenta propia
  app.post('/cuenta/contrasena', async (c) => {
    const r = z
      .object({ actual: z.string().max(200), nueva: z.string().min(CONTRASENA_MIN).max(200) })
      .safeParse(await c.req.json().catch(() => null))
    if (!r.success) return c.json({ error: `La nueva contraseña debe tener al menos ${CONTRASENA_MIN} caracteres.` }, 422)
    const yo = c.get('usuario')
    const [u] = await deps.db.select().from(usuarios).where(eq(usuarios.id, yo.id))
    if (!(await verificarContrasena(r.data.actual, u.hashContrasena))) {
      return c.json({ error: 'La contraseña actual no es correcta.' }, 422)
    }
    await deps.db.update(usuarios).set({ hashContrasena: await hashContrasena(r.data.nueva) }).where(eq(usuarios.id, yo.id))
    return c.body(null, 204)
  })

  // ---- Usuarios (solo la dueña)
  app.get('/usuarios', soloDuena, async (c) => {
    const lista = await deps.db
      .select({ id: usuarios.id, nombre: usuarios.nombre, correo: usuarios.correo, rol: usuarios.rol, activo: usuarios.activo, ultimoAcceso: usuarios.ultimoAcceso })
      .from(usuarios)
      .orderBy(usuarios.nombre)
    return c.json({ usuarios: lista })
  })

  app.post('/usuarios', soloDuena, async (c) => {
    const r = esquemaNuevoUsuario.safeParse(await c.req.json().catch(() => null))
    if (!r.success) return c.json({ error: r.error.issues[0]?.message ?? 'Datos no válidos.' }, 422)
    const [existe] = await deps.db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.correo, r.data.correo))
    if (existe) return c.json({ error: 'Ya existe una cuenta con ese correo.' }, 409)
    const [u] = await deps.db
      .insert(usuarios)
      .values({ nombre: r.data.nombre, correo: r.data.correo, rol: r.data.rol, hashContrasena: await hashContrasena(r.data.contrasena) })
      .returning({ id: usuarios.id, nombre: usuarios.nombre, correo: usuarios.correo, rol: usuarios.rol, activo: usuarios.activo })
    return c.json({ usuario: u }, 201)
  })

  app.patch('/usuarios/:id', soloDuena, async (c) => {
    const id = Number(c.req.param('id'))
    const r = z.object({ activo: z.boolean().optional(), rol: z.enum(ROLES).optional() }).safeParse(await c.req.json().catch(() => null))
    if (!r.success) return c.json({ error: 'Datos no válidos.' }, 422)
    if (id === c.get('usuario').id) return c.json({ error: 'No puedes desactivar ni cambiar tu propia cuenta.' }, 422)
    const [u] = await deps.db.update(usuarios).set(r.data).where(eq(usuarios.id, id)).returning({ id: usuarios.id, activo: usuarios.activo, rol: usuarios.rol })
    if (!u) return c.json({ error: 'No existe esa cuenta.' }, 404)
    if (u.activo === false) await deps.db.delete(sesiones).where(eq(sesiones.usuarioId, id))
    // Siempre debe quedar al menos una dueña activa
    const [{ n }] = await deps.db.select({ n: count() }).from(usuarios).where(and(eq(usuarios.rol, 'duena'), eq(usuarios.activo, true)))
    if (n === 0) {
      await deps.db.update(usuarios).set({ rol: 'duena', activo: true }).where(eq(usuarios.id, id))
      return c.json({ error: 'Debe quedar al menos una dueña activa.' }, 422)
    }
    return c.json({ usuario: u })
  })

  return app
}

