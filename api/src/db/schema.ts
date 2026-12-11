import { boolean, date, index, integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

const ts = (name: string) => timestamp(name, { withTimezone: true })

export const usuarios = pgTable('usuarios', {
  id: serial('id').primaryKey(),
  nombre: text('nombre').notNull(),
  correo: text('correo').notNull().unique(),
  hashContrasena: text('hash_contrasena').notNull(),
  rol: text('rol', { enum: ['duena', 'equipo'] }).notNull(),
  activo: boolean('activo').notNull().default(true),
  ultimoAcceso: ts('ultimo_acceso'),
  creadoEn: ts('creado_en').notNull().defaultNow(),
})

export const sesiones = pgTable('sesiones', {
  /** sha256 del token; el token en claro solo vive en la cookie. */
  id: text('id').primaryKey(),
  usuarioId: integer('usuario_id')
    .notNull()
    .references(() => usuarios.id, { onDelete: 'cascade' }),
  expiraEn: ts('expira_en').notNull(),
})

export const solicitudes = pgTable(
  'solicitudes',
  {
    id: serial('id').primaryKey(),
    codigo: text('codigo').notNull().unique(),
    tipo: text('tipo', { enum: ['alquiler', 'consulta'] }).notNull(),
    estado: text('estado', {
      enum: ['nueva', 'en_revision', 'esperando_respuesta', 'aprobada', 'rechazada', 'archivada'],
    })
      .notNull()
      .default('nueva'),
    nombre: text('nombre').notNull(),
    correo: text('correo').notNull(),
    telefono: text('telefono').notNull(),
    /** Solo alquiler. */
    fecha: date('fecha', { mode: 'string' }),
    descripcion: text('descripcion').notNull(),
    /** Campos propios del tipo (horario, frecuencia, actividad, asistentes, montaje). */
    detalles: jsonb('detalles').$type<Record<string, unknown>>().notNull().default({}),
    consentimiento: boolean('consentimiento').notNull(),
    creadaEn: ts('creada_en').notNull().defaultNow(),
    actualizadaEn: ts('actualizada_en').notNull().defaultNow(),
    /** Cuándo pasó a Aprobada, Rechazada o Archivada. Cuenta para el borrado a los 12 meses. */
    cerradaEn: ts('cerrada_en'),
  },
  (t) => [index('solicitudes_estado_idx').on(t.estado), index('solicitudes_creada_idx').on(t.creadaEn)],
)

export const actividad = pgTable(
  'actividad',
  {
    id: serial('id').primaryKey(),
    solicitudId: integer('solicitud_id')
      .notNull()
      .references(() => solicitudes.id, { onDelete: 'cascade' }),
    usuarioId: integer('usuario_id').references(() => usuarios.id, { onDelete: 'set null' }),
    accion: text('accion').notNull(),
    deEstado: text('de_estado'),
    aEstado: text('a_estado'),
    mensaje: text('mensaje'),
    esInterna: boolean('es_interna').notNull().default(false),
    correoEnviado: boolean('correo_enviado'),
    creadaEn: ts('creada_en').notNull().defaultNow(),
  },
  (t) => [index('actividad_solicitud_idx').on(t.solicitudId)],
)

export const plantillasCorreo = pgTable('plantillas_correo', {
  id: serial('id').primaryKey(),
  accion: text('accion').notNull().unique(),
  nombre: text('nombre').notNull(),
  asunto: text('asunto').notNull(),
  cuerpo: text('cuerpo').notNull(),
})

export const contadores = pgTable('contadores', {
  anio: integer('anio').primaryKey(),
  valor: integer('valor').notNull(),
})
