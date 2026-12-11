import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import * as schema from './schema.ts'
import type { DB } from './tipos.ts'

export const CARPETA_MIGRACIONES = fileURLToPath(new URL('../../drizzle', import.meta.url))

export async function conectar(url: string): Promise<{ db: DB; cerrar: () => Promise<void> }> {
  const pool = new pg.Pool({ connectionString: url, max: 10 })
  const db = drizzle(pool, { schema })
  await migrate(db, { migrationsFolder: CARPETA_MIGRACIONES })
  return { db: db as unknown as DB, cerrar: () => pool.end() }
}
