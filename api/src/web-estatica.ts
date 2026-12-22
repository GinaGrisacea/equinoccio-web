import { serveStatic } from '@hono/node-server/serve-static'
import type { Hono } from 'hono'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * Sirve la web compilada (dist/) desde el mismo servidor que la API.
 * Se usa en hostings de un solo servicio (Render). En Dokploy lo hace Nginx.
 */
export function montarWeb(app: Hono, dir: string) {
  app.use('/assets/*', async (c, next) => {
    await next()
    if (c.res.ok) c.header('Cache-Control', 'public, max-age=31536000, immutable')
  })
  app.use('*', serveStatic({ root: dir }))

  let indice: string | undefined
  // Rutas de React Router (/alquiler, /admin/...): siempre index.html
  app.get('*', async (c) => {
    if (c.req.path.startsWith('/api/')) return c.json({ error: 'No encontrado.' }, 404)
    indice ??= await readFile(join(dir, 'index.html'), 'utf8')
    c.header('Cache-Control', 'no-cache')
    return c.html(indice)
  })
  app.notFound((c) => c.json({ error: 'No encontrado.' }, 404))
}
