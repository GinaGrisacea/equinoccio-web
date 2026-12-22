import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import * as schema from './schema.ts'
import type { DB } from './tipos.ts'

export const CARPETA_MIGRACIONES = fileURLToPath(new URL('../../drizzle', import.meta.url))

export async function conectar(url: string): Promise<{ db: DB; cerrar: () => Promise<void> }> {
  const pool = new pg.Pool({ connectionString: url, max: 10, idleTimeoutMillis: 60_000, connectionTimeoutMillis: 15_000 })
  // Neon suspende la base tras unos minutos sin uso y corta las conexiones inactivas:
  // se registra y el pool abre una nueva en la siguiente consulta, sin tumbar el servidor.
  pool.on('error', (e) => console.warn('[db] conexión inactiva cerrada:', e.message))
  const db = drizzle(pool, { schema })
  await migrate(db, { migrationsFolder: CARPETA_MIGRACIONES })
  return { db: db as unknown as DB, cerrar: () => pool.end() }
}
