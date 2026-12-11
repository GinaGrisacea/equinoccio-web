import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { crearApp } from '../src/app.ts'
import { leerConfig } from '../src/config.ts'
import { CARPETA_MIGRACIONES } from '../src/db/cliente.ts'
import * as schema from '../src/db/schema.ts'
import type { DB } from '../src/db/tipos.ts'
import { hashContrasena } from '../src/servicios/auth.ts'
import { CorreoMemoria } from '../src/servicios/correo.ts'
import { Limitador } from '../src/servicios/limite.ts'
import { sembrarPlantillas } from '../src/servicios/plantillas.ts'

export const SITIO = 'https://equinoccio.test'
export const CONTRASENA = 'contrasena-segura-1'

export async function montar(opts: { ahora?: Date } = {}) {
  const pg = new PGlite()
  const db = drizzle(pg, { schema }) as unknown as DB
  await migrate(drizzle(pg), { migrationsFolder: CARPETA_MIGRACIONES })
  await sembrarPlantillas(db)
  const hash = await hashContrasena(CONTRASENA)
  await db.insert(schema.usuarios).values([
    { nombre: 'Dueña', correo: 'duena@equinoccio.test', rol: 'duena', hashContrasena: hash },
    { nombre: 'Equipo', correo: 'equipo@equinoccio.test', rol: 'equipo', hashContrasena: hash },
  ])
  const correo = new CorreoMemoria()
  const ahora = opts.ahora ?? new Date('2026-12-10T15:00:00Z')
  const app = crearApp({
    db,
    correo,
    config: { ...leerConfig({ SITIO_URL: SITIO }), produccion: false },
    limites: { solicitudes: new Limitador(5, 600_000), acceso: new Limitador(8, 900_000) },
    ahora: () => ahora,
  })

  type Respuesta = Omit<Response, 'json'> & { json(): Promise<any> }
  const pedir = (ruta: string, init: { method?: string; body?: unknown; cookie?: string; ip?: string } = {}): Promise<Respuesta> =>
    app.request(`/api${ruta}`, {
      method: init.method ?? (init.body ? 'POST' : 'GET'),
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': init.ip ?? '10.0.0.1',
        ...(init.cookie ? { cookie: init.cookie } : {}),
      },
    }) as unknown as Promise<Respuesta>

  const entrar = async (quien: 'duena' | 'equipo') => {
    const r = await pedir('/sesion', { body: { correo: `${quien}@equinoccio.test`, contrasena: CONTRASENA }, ip: `ip-${quien}` })
    if (r.status !== 200) throw new Error(`no pudo entrar ${quien}: ${r.status}`)
    return r.headers.get('set-cookie')!.split(';')[0]
  }

  return { pg, db, app, correo, pedir, entrar, cerrar: () => pg.close() }
}

export const alquilerValido = {
  tipo: 'alquiler',
  nombre: 'Compañía La Ronda',
  correo: 'ronda@ejemplo.com',
  telefono: '+593 98 451 4064',
  fecha: '2026-12-20',
  horaInicio: '18:00',
  horaFin: '21:00',
  incluyeMontaje: true,
  frecuencia: 'unica',
  actividad: 'ensayo',
  asistentes: 25,
  descripcion: 'Ensayo general de nuestra obra de fin de año, con luces básicas.',
  consentimiento: true,
}
