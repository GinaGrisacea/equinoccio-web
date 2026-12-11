import { and, inArray, lt } from 'drizzle-orm'
import { ESTADOS_CERRADOS } from '@equinoccio/shared'
import { sesiones, solicitudes } from '../db/schema.ts'
import type { DB } from '../db/tipos.ts'

/**
 * Privacidad (plan, 10 dic.): las solicitudes cerradas se guardan 12 meses.
 * Borra las cerradas hace más de `meses` meses (y su historial, por cascada) y las sesiones vencidas.
 */
export async function purgar(db: DB, meses: number, ahora = new Date()) {
  const limite = new Date(ahora)
  limite.setMonth(limite.getMonth() - meses)
  const borradas = await db
    .delete(solicitudes)
    .where(and(inArray(solicitudes.estado, ESTADOS_CERRADOS), lt(solicitudes.cerradaEn, limite)))
    .returning({ codigo: solicitudes.codigo })
  await db.delete(sesiones).where(lt(sesiones.expiraEn, ahora))
  return borradas.map((b) => b.codigo)
}
