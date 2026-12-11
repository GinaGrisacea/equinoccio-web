import { labelActividad, labelFrecuencia } from '@equinoccio/shared'

type S = { tipo: string; fecha: string | null; descripcion: string; detalles: Record<string, unknown> }

/** Resumen en texto plano para los correos. */
export function resumen(s: S) {
  if (s.tipo !== 'alquiler') return `Consulta:\n${s.descripcion}`
  const d = s.detalles as Record<string, string | number | boolean>
  return [
    `Fecha: ${s.fecha}`,
    `Horario: ${d.horaInicio} a ${d.horaFin}${d.incluyeMontaje ? ' (incluye montaje y desmontaje)' : ''}`,
    `Frecuencia: ${labelFrecuencia(String(d.frecuencia))}`,
    `Actividad: ${labelActividad(String(d.actividad))}`,
    `Asistentes: ${d.asistentes}`,
    `Descripción: ${s.descripcion}`,
  ].join('\n')
}
