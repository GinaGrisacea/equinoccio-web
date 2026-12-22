import { Hono } from 'hono'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { montarWeb } from '../src/web-estatica.ts'

function crear() {
  const dir = mkdtempSync(join(tmpdir(), 'web-'))
  mkdirSync(join(dir, 'assets'))
  writeFileSync(join(dir, 'index.html'), '<!doctype html><title>Equinoccio</title>')
  writeFileSync(join(dir, 'assets', 'app-123.js'), 'console.log(1)')
  const api = new Hono().basePath('/api')
  api.get('/salud', (c) => c.json({ ok: true }))
  const raiz = new Hono()
  raiz.route('/', api)
  montarWeb(raiz, dir)
  return raiz
}

describe('montarWeb', () => {
  const app = crear()

  it('la API sigue respondiendo', async () => {
    expect(await (await app.request('/api/salud')).json()).toEqual({ ok: true })
  })

  it('sirve los archivos con caché larga', async () => {
    const r = await app.request('/assets/app-123.js')
    expect(r.status).toBe(200)
    expect(r.headers.get('cache-control')).toContain('immutable')
  })

  it('las rutas del sitio y del panel devuelven index.html', async () => {
    for (const ruta of ['/', '/alquiler', '/admin/solicitudes/3']) {
      const r = await app.request(ruta)
      expect(r.status).toBe(200)
      expect(await r.text()).toContain('<title>Equinoccio</title>')
    }
  })

  it('una ruta de API inexistente da 404 en JSON, no la web', async () => {
    const r = await app.request('/api/no-existe')
    expect(r.status).toBe(404)
    expect(await r.json()).toEqual({ error: 'No encontrado.' })
  })
})
