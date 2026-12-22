import { AFORO_MAXIMO } from '@equinoccio/shared'

export type Config = {
  produccion: boolean
  sitioUrl: string
  /** Bandeja que recibe los avisos y a la que vuelven las respuestas. */
  correoAvisos: string
  aforo: number
  zonaHoraria: string
  diasSesion: number
  mesesRetencion: number
}

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    produccion: env.NODE_ENV === 'production',
    // En Render, RENDER_EXTERNAL_URL trae la dirección pública del servicio
    sitioUrl: (env.SITIO_URL || env.RENDER_EXTERNAL_URL || 'http://localhost:5173').replace(/\/$/, ''),
    correoAvisos: env.CORREO_AVISOS ?? 'equinoccioartesvivas@gmail.com',
    aforo: Number(env.AFORO_MAXIMO ?? AFORO_MAXIMO),
    zonaHoraria: env.ZONA_HORARIA ?? 'America/Guayaquil',
    diasSesion: 7,
    mesesRetencion: 12,
  }
}

/** Fecha AAAA-MM-DD de hoy en la zona horaria del local (Cuenca). */
export function hoyEn(zona: string, ahora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora)
}
