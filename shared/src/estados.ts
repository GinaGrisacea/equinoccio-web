export const ESTADOS = ['nueva', 'en_revision', 'esperando_respuesta', 'aprobada', 'rechazada', 'archivada'] as const
export type Estado = (typeof ESTADOS)[number]

export const ESTADO_LABEL: Record<Estado, string> = {
  nueva: 'Nueva',
  en_revision: 'En revisión',
  esperando_respuesta: 'Esperando respuesta',
  aprobada: 'Aprobada',
  rechazada: 'Rechazada',
  archivada: 'Archivada',
}

export const ROLES = ['duena', 'equipo'] as const
export type Rol = (typeof ROLES)[number]
export const ROL_LABEL: Record<Rol, string> = { duena: 'Dueña', equipo: 'Equipo' }

/** Estados en los que la solicitud ya está cerrada (cuentan para el borrado a los 12 meses). */
export const ESTADOS_CERRADOS: Estado[] = ['aprobada', 'rechazada', 'archivada']

export const ACCIONES = ['revisar', 'pedir_info', 'retomar', 'aprobar', 'rechazar', 'archivar', 'nota'] as const
export type Accion = (typeof ACCIONES)[number]

type Regla = { desde: Estado[]; hacia: Estado | null; roles: Rol[]; correo: boolean }

/**
 * Reglas del ciclo de vida (plan, 10 dic.):
 * Nueva → En revisión → Esperando respuesta (repetible) → Aprobada o Rechazada → Archivada.
 * Solo la dueña aprueba, rechaza y archiva. El equipo ve, comenta y pide información.
 */
export const REGLAS: Record<Accion, Regla> = {
  revisar: { desde: ['nueva'], hacia: 'en_revision', roles: ['duena', 'equipo'], correo: false },
  pedir_info: { desde: ['nueva', 'en_revision', 'esperando_respuesta'], hacia: 'esperando_respuesta', roles: ['duena', 'equipo'], correo: true },
  retomar: { desde: ['esperando_respuesta'], hacia: 'en_revision', roles: ['duena', 'equipo'], correo: false },
  aprobar: { desde: ['nueva', 'en_revision', 'esperando_respuesta'], hacia: 'aprobada', roles: ['duena'], correo: true },
  rechazar: { desde: ['nueva', 'en_revision', 'esperando_respuesta'], hacia: 'rechazada', roles: ['duena'], correo: true },
  archivar: { desde: ['aprobada', 'rechazada'], hacia: 'archivada', roles: ['duena'], correo: false },
  nota: { desde: [...ESTADOS], hacia: null, roles: ['duena', 'equipo'], correo: false },
}

export function accionesPermitidas(estado: Estado, rol: Rol): Accion[] {
  return ACCIONES.filter((a) => REGLAS[a].desde.includes(estado) && REGLAS[a].roles.includes(rol))
}

export const ACCION_LABEL: Record<Accion, string> = {
  revisar: 'Marcar en revisión',
  pedir_info: 'Pedir más información',
  retomar: 'Retomar revisión',
  aprobar: 'Aprobar',
  rechazar: 'Rechazar',
  archivar: 'Archivar',
  nota: 'Nota interna',
}
