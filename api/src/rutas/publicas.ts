import { crearEsquemaSolicitud, erroresPorCampo } from '@equinoccio/shared'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { actividad, solicitudes } from '../db/schema.ts'
import type { Deps, Env } from '../contexto.ts'
import { hoyEn } from '../config.ts'
import { siguienteCodigo } from '../servicios/codigo.ts'
import { rellenar } from '../servicios/correo.ts'
import { obtenerPlantilla } from '../servicios/plantillas.ts'
import { resumen } from '../servicios/resumen.ts'

export function rutasPublicas(deps: Deps) {
  const app = new Hono<Env>()
  const ahora = deps.ahora ?? (() => new Date())

  app.get('/salud', (c) => c.json({ ok: true }))

  app.post(
    '/solicitudes',
    bodyLimit({ maxSize: 20 * 1024, onError: (c) => c.json({ error: 'La solicitud es demasiado grande.' }, 413) }),
    async (c) => {
      if (!deps.limites.solicitudes.permitir(c.get('ip'))) {
        return c.json({ error: 'Has enviado varias solicitudes seguidas. Espera unos minutos e inténtalo de nuevo.' }, 429)
      }
      let cuerpo: unknown
      try {
        cuerpo = await c.req.json()
      } catch {
        return c.json({ error: 'No pudimos leer los datos enviados.' }, 400)
      }

      // Trampa para bots: si llenaron el campo oculto, respondemos como si todo fuera bien y no guardamos nada.
      if (cuerpo && typeof cuerpo === 'object' && 'sitioWeb' in cuerpo && (cuerpo as { sitioWeb?: unknown }).sitioWeb) {
        return c.json({ codigo: 'EQ-0000-0000' }, 201)
      }

      const esquema = crearEsquemaSolicitud({ aforo: deps.config.aforo, hoy: hoyEn(deps.config.zonaHoraria, ahora()) })
      const r = esquema.safeParse(cuerpo)
      if (!r.success) return c.json({ error: 'Revisa los campos marcados.', campos: erroresPorCampo(r.error) }, 422)
      const d = r.data

      const fila =
        d.tipo === 'alquiler'
          ? {
              tipo: d.tipo,
              nombre: d.nombre,
              correo: d.correo,
              telefono: d.telefono,
              fecha: d.fecha,
              descripcion: d.descripcion,
              detalles: {
                horaInicio: d.horaInicio,
                horaFin: d.horaFin,
                incluyeMontaje: d.incluyeMontaje,
                frecuencia: d.frecuencia,
                actividad: d.actividad,
                asistentes: d.asistentes,
              },
              consentimiento: d.consentimiento,
            }
          : {
              tipo: d.tipo,
              nombre: d.nombre,
              correo: d.correo,
              telefono: d.telefono,
              fecha: null,
              descripcion: d.mensaje,
              detalles: {},
              consentimiento: d.consentimiento,
            }

      const creada = await deps.db.transaction(async (tx) => {
        const codigo = await siguienteCodigo(tx, Number(hoyEn(deps.config.zonaHoraria, ahora()).slice(0, 4)))
        const [s] = await tx.insert(solicitudes).values({ ...fila, codigo }).returning()
        await tx.insert(actividad).values({ solicitudId: s.id, accion: 'creada', aEstado: 'nueva' })
        return s
      })

      // Correos: si fallan, la solicitud ya quedó guardada; lo dejamos anotado en el historial.
      const vars = {
        nombre: creada.nombre,
        codigo: creada.codigo,
        correo: creada.correo,
        telefono: creada.telefono,
        tipo: creada.tipo === 'alquiler' ? 'Alquiler de sala' : 'Otra consulta',
        resumen: resumen(creada),
        enlace: `${deps.config.sitioUrl}/admin/solicitudes/${creada.id}`,
      }
      const envios: [string, () => Promise<void>][] = [
        ['acuse', async () => {
          const p = await obtenerPlantilla(deps.db, 'acuse')
          await deps.correo.enviar({ para: creada.correo, asunto: rellenar(p!.asunto, vars), texto: rellenar(p!.cuerpo, vars), responderA: deps.config.correoAvisos })
        }],
        ['aviso', async () => {
          const p = await obtenerPlantilla(deps.db, 'aviso')
          await deps.correo.enviar({ para: deps.config.correoAvisos, asunto: rellenar(p!.asunto, vars), texto: rellenar(p!.cuerpo, vars), responderA: creada.correo })
        }],
      ]
      for (const [nombre, enviar] of envios) {
        try {
          await enviar()
        } catch (e) {
          console.error(`[correo] no se pudo enviar ${nombre} de ${creada.codigo}:`, e)
          await deps.db.insert(actividad).values({
            solicitudId: creada.id,
            accion: 'correo_fallido',
            mensaje: `No se pudo enviar el correo de ${nombre === 'acuse' ? 'acuse al solicitante' : 'aviso al equipo'}.`,
            esInterna: true,
            correoEnviado: false,
          })
        }
      }

      return c.json({ codigo: creada.codigo }, 201)
    },
  )

  return app
}
