import { getConnInfo } from '@hono/node-server/conninfo'
import { Hono } from 'hono'
import { csrf } from 'hono/csrf'
import { secureHeaders } from 'hono/secure-headers'
import type { Deps, Env } from './contexto.ts'
import { rutasAdmin } from './rutas/admin.ts'
import { rutasPublicas } from './rutas/publicas.ts'
import { rutasSesion } from './rutas/sesion.ts'

export function crearApp(deps: Deps) {
  const app = new Hono<Env>().basePath('/api')

  app.use('*', secureHeaders())
  // Rechaza envíos de formularios desde otros sitios (CSRF) en todo lo que no sea GET
  app.use('*', csrf({ origin: (origen) => origen === deps.config.sitioUrl }))
  app.use('*', async (c, next) => {
    // Detrás de Traefik/Nginx la IP real llega en X-Forwarded-For
    const xff = c.req.header('x-forwarded-for')?.split(',')[0]?.trim()
    let ip = xff ?? 'desconocida'
    if (!xff) {
      try {
        ip = getConnInfo(c).remote.address ?? ip
      } catch {
        /* en pruebas no hay conexión real */
      }
    }
    c.set('ip', ip)
    await next()
  })

  app.route('/', rutasPublicas(deps))
  app.route('/sesion', rutasSesion(deps))
  app.route('/admin', rutasAdmin(deps))

  app.notFound((c) => c.json({ error: 'No encontrado.' }, 404))
  app.onError((err, c) => {
    console.error(err)
    return c.json({ error: 'Algo falló en el servidor. Inténtalo de nuevo en unos minutos.' }, 500)
  })
  return app
}
