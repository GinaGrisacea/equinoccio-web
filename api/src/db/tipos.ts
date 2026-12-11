import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import type * as schema from './schema.ts'

/** Base de datos de la app: PostgreSQL en producción, PGlite en pruebas. */
export type DB = PgDatabase<PgQueryResultHKT, typeof schema>
