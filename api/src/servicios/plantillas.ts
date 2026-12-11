import { sql } from 'drizzle-orm'
import { plantillasCorreo } from '../db/schema.ts'
import type { DB } from '../db/tipos.ts'

/** Plantillas iniciales. Se crean solo si no existen; luego se pueden ajustar en la base de datos. */
export const PLANTILLAS = [
  {
    accion: 'acuse',
    nombre: 'Acuse de recibo',
    asunto: 'Recibimos tu solicitud {codigo} · Equinoccio Artes',
    cuerpo:
      'Hola {nombre}:\n\nRecibimos tu solicitud {codigo}. La revisaremos y te responderemos por este medio, normalmente en un plazo de 2 días hábiles.\n\nResumen:\n{resumen}\n\nSi necesitas añadir algo, responde a este correo indicando tu código.\n\nEquinoccio Artes\nCalle del Batán 3-17 y Guayas, Cuenca · 098 451 4064',
  },
  {
    accion: 'pedir_info',
    nombre: 'Pedir más información',
    asunto: 'Tu solicitud {codigo}: necesitamos más información',
    cuerpo: 'Hola {nombre}:\n\nGracias por tu solicitud {codigo}. Para continuar necesitamos lo siguiente:\n\n{mensaje}\n\nPuedes responder directamente a este correo.\n\nEquinoccio Artes',
  },
  {
    accion: 'aprobar',
    nombre: 'Aprobación',
    asunto: 'Tu solicitud {codigo} fue aprobada',
    cuerpo: 'Hola {nombre}:\n\n¡Buenas noticias! Tu solicitud {codigo} fue aprobada.\n\n{mensaje}\n\nCualquier duda, responde a este correo o escríbenos al 098 451 4064.\n\nEquinoccio Artes',
  },
  {
    accion: 'rechazar',
    nombre: 'Rechazo',
    asunto: 'Sobre tu solicitud {codigo}',
    cuerpo: 'Hola {nombre}:\n\nGracias por pensar en Equinoccio. Lamentablemente no podemos aceptar tu solicitud {codigo}.\n\n{mensaje}\n\nEsperamos verte pronto en otra ocasión.\n\nEquinoccio Artes',
  },
  {
    accion: 'aviso',
    nombre: 'Aviso interno de nueva solicitud',
    asunto: 'Nueva solicitud {codigo} · {tipo}',
    cuerpo: 'Llegó una nueva solicitud {codigo} de {nombre} ({correo}, {telefono}).\n\n{resumen}\n\nRevísala en el panel: {enlace}',
  },
] as const

export async function sembrarPlantillas(db: DB) {
  await db.insert(plantillasCorreo).values([...PLANTILLAS]).onConflictDoNothing({ target: plantillasCorreo.accion })
}

export async function obtenerPlantilla(db: DB, accion: string) {
  const [p] = await db.select().from(plantillasCorreo).where(sql`${plantillasCorreo.accion} = ${accion}`)
  return p ?? PLANTILLAS.find((x) => x.accion === accion)
}
