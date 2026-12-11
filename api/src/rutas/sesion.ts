import { and, eq, gt } from 'drizzle-orm'
import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import { z } from 'zod'
import type { Deps, Env } from '../contexto.ts'
import { sesiones, usuarios } from '../db/schema.ts'
import { HASH_FICTICIO, hashToken, nuevoToken, verificarContrasena } from '../servicios/auth.ts'

export const COOKIE = 'eq_sesion'

const esquemaAcceso = z.object({ correo: z.string().trim().toLowerCase().max(160), contrasena: z.string().max(200) })

export function rutasSesion(deps: Deps) {
  const app = new Hono<Env>()
  const ahora = deps.ahora ?? (() => new Date())

  app.post('/', async (c) => {
    const r = esquemaAcceso.safeParse(await c.req.json().catch(() => null))
    if (!r.success) return c.json({ error: 'Escribe tu correo y contraseña.' }, 400)
    const { correo, contrasena } = r.data
    if (!deps.limites.acceso.permitir(`${c.get('ip')}|${correo}`)) {
      return c.json({ error: 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.' }, 429)
    }
    const [u] = await deps.db.select().from(usuarios).where(eq(usuarios.correo, correo))
    const ok = await verificarContrasena(contrasena, u?.hashContrasena ?? HASH_FICTICIO)
    if (!u || !ok || !u.activo) return c.json({ error: 'Correo o contraseña incorrectos.' }, 401)

    const token = nuevoToken()
    const expira = new Date(ahora().getTime() + deps.config.diasSesion * 86_400_000)
    await deps.db.insert(sesiones).values({ id: hashToken(token), usuarioId: u.id, expiraEn: expira })
    await deps.db.update(usuarios).set({ ultimoAcceso: ahora() }).where(eq(usuarios.id, u.id))
    setCookie(c, COOKIE, token, {
      httpOnly: true,
      secure: deps.config.produccion,
      sameSite: 'Strict',
      path: '/api',
      expires: expira,
    })
    return c.json({ usuario: { id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol } })
  })

  app.get('/', requiereSesion(deps), (c) => c.json({ usuario: c.get('usuario') }))

  app.delete('/', async (c) => {
    const token = getCookie(c, COOKIE)
    if (token) await deps.db.delete(sesiones).where(eq(sesiones.id, hashToken(token)))
    deleteCookie(c, COOKIE, { path: '/api' })
    return c.body(null, 204)
  })

  return app
}

export function requiereSesion(deps: Deps) {
  const ahora = deps.ahora ?? (() => new Date())
  return createMiddleware<Env>(async (c, next) => {
    const token = getCookie(c, COOKIE)
    if (!token) return c.json({ error: 'Inicia sesión.' }, 401)
    const [fila] = await deps.db
      .select({ id: usuarios.id, nombre: usuarios.nombre, correo: usuarios.correo, rol: usuarios.rol, activo: usuarios.activo })
      .from(sesiones)
      .innerJoin(usuarios, eq(usuarios.id, sesiones.usuarioId))
      .where(and(eq(sesiones.id, hashToken(token)), gt(sesiones.expiraEn, ahora())))
    if (!fila || !fila.activo) return c.json({ error: 'Tu sesión venció. Inicia sesión de nuevo.' }, 401)
    c.set('usuario', { id: fila.id, nombre: fila.nombre, correo: fila.correo, rol: fila.rol })
    await next()
  })
}

export const soloDuena = createMiddleware<Env>(async (c, next) => {
  if (c.get('usuario').rol !== 'duena') return c.json({ error: 'Solo la dueña puede hacer esto.' }, 403)
  await next()
})
