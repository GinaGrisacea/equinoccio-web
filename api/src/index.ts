import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { resolve } from 'node:path'
import { eq } from 'drizzle-orm'
import { crearApp } from './app.ts'
import { leerConfig } from './config.ts'
import { conectar } from './db/cliente.ts'
import { usuarios } from './db/schema.ts'
import { hashContrasena } from './servicios/auth.ts'
import { crearCorreo } from './servicios/correo.ts'
import { Limitador } from './servicios/limite.ts'
import { sembrarPlantillas } from './servicios/plantillas.ts'
import { purgar } from './servicios/retencion.ts'
import { montarWeb } from './web-estatica.ts'

const url = process.env.DATABASE_URL
if (!url) throw new Error('Falta DATABASE_URL')

const config = leerConfig()
const { db, cerrar } = await conectar(url)
await sembrarPlantillas(db)

// Primera cuenta de la dueña, solo si aún no hay ninguna
const inicial = { correo: process.env.INICIAL_DUENA_CORREO, contrasena: process.env.INICIAL_DUENA_CONTRASENA }
if (inicial.correo && inicial.contrasena) {
  const correo = inicial.correo.trim().toLowerCase()
  const [ya] = await db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.correo, correo))
  if (!ya) {
    await db.insert(usuarios).values({
      nombre: process.env.INICIAL_DUENA_NOMBRE || 'Dueña',
      correo,
      rol: 'duena',
      hashContrasena: await hashContrasena(inicial.contrasena),
    })
    console.info(`Cuenta de la dueña creada: ${correo}`)
  }
}

const app = crearApp({
  db,
  correo: crearCorreo(),
  config,
  limites: { solicitudes: new Limitador(5, 10 * 60_000), acceso: new Limitador(8, 15 * 60_000) },
})

const purgarAhora = () =>
  purgar(db, config.mesesRetencion)
    .then((c) => c.length && console.info(`Borradas por antigüedad: ${c.join(', ')}`))
    .catch((e) => console.error('Error al borrar solicitudes antiguas', e))
await purgarAhora()
const diario = setInterval(purgarAhora, 24 * 3_600_000)

// En Render (un solo servicio) la API también sirve la web: WEB_DIR=../dist
const raiz = new Hono()
raiz.route('/', app)
if (process.env.WEB_DIR) {
  montarWeb(raiz, resolve(process.env.WEB_DIR))
  console.info(`Sirviendo la web desde ${resolve(process.env.WEB_DIR)}`)
}

const port = Number(process.env.PORT ?? 3000)
const server = serve({ fetch: raiz.fetch, port }, () => console.info(`API de Equinoccio en el puerto ${port}`))

for (const senal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(senal, () => {
    clearInterval(diario)
    server.close(() => cerrar().then(() => process.exit(0)))
  })
}
