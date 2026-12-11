import { z } from 'zod'

/** Aforo máximo de la sala. PENDIENTE: dato real de Equinoccio. */
export const AFORO_MAXIMO = 120
export const DESCRIPCION_MIN = 30
export const DESCRIPCION_MAX = 2000

export const TIPOS_SOLICITUD = ['alquiler', 'consulta'] as const
export type TipoSolicitud = (typeof TIPOS_SOLICITUD)[number]

export const FRECUENCIAS = [
  { id: 'unica', label: 'Única vez' },
  { id: 'semanal', label: 'Semanal' },
  { id: 'mensual', label: 'Mensual' },
] as const
export type Frecuencia = (typeof FRECUENCIAS)[number]['id']

export const TIPOS_ACTIVIDAD = [
  { id: 'taller', label: 'Taller' },
  { id: 'ensayo', label: 'Ensayo' },
  { id: 'reunion', label: 'Reunión corporativa' },
  { id: 'fotos', label: 'Sesión de fotos' },
  { id: 'social', label: 'Evento social' },
  { id: 'otro', label: 'Otro' },
] as const
export type TipoActividad = (typeof TIPOS_ACTIVIDAD)[number]['id']

const ids = <T extends readonly { id: string }[]>(xs: T) => xs.map((x) => x.id) as [T[number]['id'], ...T[number]['id'][]]

export const labelFrecuencia = (id: string) => FRECUENCIAS.find((f) => f.id === id)?.label ?? id
export const labelActividad = (id: string) => TIPOS_ACTIVIDAD.find((t) => t.id === id)?.label ?? id

const texto = (min: number, max: number, msg: string) =>
  z.string({ error: msg }).trim().min(min, msg).max(max, `Máximo ${max} caracteres.`)

/** Fecha local de hoy en formato AAAA-MM-DD (zona horaria de quien valida). */
export function hoyISO(now = new Date()) {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const base = {
  nombre: texto(2, 120, 'Escribe tu nombre o el de tu organización.'),
  correo: z
    .string({ error: 'Escribe tu correo.' })
    .trim()
    .max(160, 'Máximo 160 caracteres.')
    .pipe(z.email({ error: 'Escribe un correo válido, por ejemplo nombre@correo.com.' })),
  telefono: z
    .string({ error: 'Escribe tu teléfono.' })
    .trim()
    .max(30, 'Máximo 30 caracteres.')
    .refine((v) => v.replace(/\D/g, '').length >= 7, 'Escribe un teléfono con al menos 7 dígitos.')
    .refine((v) => /^[+\d\s().-]+$/.test(v), 'Usa solo números, espacios y el signo +.'),
  consentimiento: z.literal(true, { error: 'Necesitamos tu consentimiento para guardar los datos.' }),
  /** Trampa para bots: debe llegar vacío. */
  sitioWeb: z.string().max(0).optional(),
}

export function crearEsquemaAlquiler(opts: { aforo?: number; hoy?: string } = {}) {
  const aforo = opts.aforo ?? AFORO_MAXIMO
  return z
    .object({
      tipo: z.literal('alquiler'),
      ...base,
      fecha: z
        .string({ error: 'Elige la fecha.' })
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Elige la fecha.')
        .refine((v) => v >= (opts.hoy ?? hoyISO()), 'La fecha no puede ser pasada.'),
      horaInicio: z.string({ error: 'Indica la hora de inicio.' }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Indica la hora de inicio.'),
      horaFin: z.string({ error: 'Indica la hora de fin.' }).regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Indica la hora de fin.'),
      incluyeMontaje: z.boolean().default(false),
      frecuencia: z.enum(ids(FRECUENCIAS), { error: 'Elige una frecuencia.' }),
      actividad: z.enum(ids(TIPOS_ACTIVIDAD), { error: 'Elige el tipo de actividad.' }),
      asistentes: z.coerce
        .number({ error: 'Indica cuántas personas asistirán.' })
        .int('Usa un número entero.')
        .min(1, 'Indica cuántas personas asistirán.')
        .max(aforo, `Supera el aforo máximo de ${aforo} personas.`),
      descripcion: z
        .string({ error: 'Describe tu actividad.' })
        .trim()
        .max(DESCRIPCION_MAX, `Máximo ${DESCRIPCION_MAX} caracteres.`)
        .superRefine((v, ctx) => {
          if (v.length < DESCRIPCION_MIN)
            ctx.addIssue({ code: 'custom', message: `Escribe al menos ${DESCRIPCION_MIN} caracteres (llevas ${v.length}).` })
        }),
    })
    .refine((d) => !(typeof d.horaInicio === 'string' && typeof d.horaFin === 'string') || d.horaFin > d.horaInicio, {
      path: ['horaFin'],
      message: 'Debe ser posterior a la hora de inicio.',
      // se evalúa aunque otros campos tengan errores, para mostrar todo de una vez
      when: (p) => {
        const v = p.value as { horaInicio?: unknown; horaFin?: unknown }
        return typeof v?.horaInicio === 'string' && typeof v?.horaFin === 'string'
      },
    })
}

export const esquemaConsulta = z.object({
  tipo: z.literal('consulta'),
  ...base,
  mensaje: texto(10, DESCRIPCION_MAX, 'Escribe tu consulta (al menos 10 caracteres).'),
})

export function crearEsquemaSolicitud(opts: { aforo?: number; hoy?: string } = {}) {
  return z.discriminatedUnion('tipo', [crearEsquemaAlquiler(opts), esquemaConsulta])
}

export type SolicitudAlquiler = z.infer<ReturnType<typeof crearEsquemaAlquiler>>
export type SolicitudConsulta = z.infer<typeof esquemaConsulta>
export type SolicitudEntrada = SolicitudAlquiler | SolicitudConsulta

/** Convierte un error de Zod en { campo: mensaje } (primer mensaje por campo). */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? '_')
    if (!(k in out)) out[k] = issue.message
  }
  return out
}
