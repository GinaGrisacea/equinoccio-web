import type { Config } from './config.ts'
import type { DB } from './db/tipos.ts'
import type { Correo } from './servicios/correo.ts'
import type { Limitador } from './servicios/limite.ts'

export type UsuarioSesion = { id: number; nombre: string; correo: string; rol: 'duena' | 'equipo' }

export type Deps = {
  db: DB
  correo: Correo
  config: Config
  limites: { solicitudes: Limitador; acceso: Limitador }
  ahora?: () => Date
}

export type Env = { Variables: { usuario: UsuarioSesion; ip: string } }
