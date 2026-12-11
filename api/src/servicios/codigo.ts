import { sql } from 'drizzle-orm'
import { contadores } from '../db/schema.ts'
import type { DB } from '../db/tipos.ts'

/** Siguiente código del año: EQ-2027-0001. Atómico gracias al upsert. */
export async function siguienteCodigo(db: Pick<DB, 'insert'>, anio: number) {
  const [fila] = await db
    .insert(contadores)
    .values({ anio, valor: 1 })
    .onConflictDoUpdate({ target: contadores.anio, set: { valor: sql`${contadores.valor} + 1` } })
    .returning({ valor: contadores.valor })
  return `EQ-${anio}-${String(fila.valor).padStart(4, '0')}`
}
