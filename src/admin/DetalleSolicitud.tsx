import { ACCION_LABEL, ESTADO_LABEL, REGLAS, labelActividad, labelFrecuencia, type Accion, type Estado } from '@equinoccio/shared'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { claseInput } from '../components/ui/campo-utils'
import { useApi } from './sesion'
import { fechaCorta, fechaHora, whatsapp } from './formato'
import { Aviso, Boton, Cargando, EstadoPill } from './ui'

type Solicitud = {
  id: number
  codigo: string
  tipo: 'alquiler' | 'consulta'
  estado: Estado
  nombre: string
  correo: string
  telefono: string
  fecha: string | null
  descripcion: string
  detalles: Record<string, string | number | boolean>
  creadaEn: string
}
type Evento = {
  id: number
  accion: string
  deEstado: Estado | null
  aEstado: Estado | null
  mensaje: string | null
  esInterna: boolean
  correoEnviado: boolean | null
  creadaEn: string
  usuario: string | null
}
type Resp = { solicitud: Solicitud; historial: Evento[]; acciones: Accion[] }

/** Texto inicial del mensaje según la acción; se puede editar antes de enviar. */
const BORRADOR: Partial<Record<Accion, string>> = {
  pedir_info: '',
  aprobar: 'Te esperamos el día acordado. Te enviaremos el presupuesto y las condiciones de uso de la sala.',
  rechazar: 'La fecha que pediste no está disponible.',
  nota: '',
}

const ACCION_EVENTO: Record<string, string> = { ...ACCION_LABEL, creada: 'Solicitud recibida', correo_fallido: 'Correo no enviado' }

export function DetalleSolicitud() {
  const { id } = useParams()
  const api = useApi()
  const [datos, setDatos] = useState<Resp | null>(null)
  const [error, setError] = useState('')
  const [abierta, setAbierta] = useState<Accion | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

  const cargar = useCallback(() => {
    api<Resp>(`/admin/solicitudes/${id}`).then(setDatos).catch((e: Error) => setError(e.message))
  }, [api, id])
  useEffect(cargar, [cargar])

  const ejecutar = async (accion: Accion, texto = '') => {
    setEnviando(true)
    setAviso(null)
    try {
      const r = await api<{ estado: Estado; correoEnviado: boolean | null }>(`/admin/solicitudes/${id}/acciones`, { body: { accion, mensaje: texto } })
      setAbierta(null)
      setMensaje('')
      setAviso(
        r.correoEnviado === false
          ? { tipo: 'error', texto: `Se guardó el cambio, pero el correo no se pudo enviar. Escríbele a la persona directamente.` }
          : { tipo: 'ok', texto: accion === 'nota' ? 'Nota guardada.' : `Listo: ${ESTADO_LABEL[r.estado]}${r.correoEnviado ? ', y se envió el correo.' : '.'}` },
      )
      cargar()
    } catch (e) {
      setAviso({ tipo: 'error', texto: (e as Error).message })
    } finally {
      setEnviando(false)
    }
  }

  if (error) return <Aviso>{error}</Aviso>
  if (!datos) return <Cargando />
  const { solicitud: s, historial, acciones } = datos
  const d = s.detalles
  const filas: [string, string][] =
    s.tipo === 'alquiler'
      ? [
          ['Fecha', s.fecha ? fechaCorta(s.fecha) : '—'],
          ['Horario', `${d.horaInicio} a ${d.horaFin}${d.incluyeMontaje ? ' · incluye montaje y desmontaje' : ''}`],
          ['Frecuencia', labelFrecuencia(String(d.frecuencia))],
          ['Actividad', labelActividad(String(d.actividad))],
          ['Asistentes', String(d.asistentes)],
        ]
      : []

  return (
    <div className="flex flex-col gap-6">
      <Link to="/admin" className="self-start text-sm font-semibold">← Volver a la lista</Link>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="m-0 font-display text-3xl font-black uppercase">{s.codigo}</h1>
        <EstadoPill estado={s.estado} />
        <span className="text-muted">{s.tipo === 'alquiler' ? 'Alquiler de sala' : 'Otra consulta'} · recibida {fechaHora(s.creadaEn)}</span>
      </div>
      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <section className="border border-line bg-white p-6 shadow-card">
            <h2 className="m-0 mb-4 font-display text-lg font-black uppercase">Solicitante</h2>
            <dl className="m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-6 gap-y-2.5">
              <dt className="text-muted">Nombre</dt><dd className="m-0 font-semibold">{s.nombre}</dd>
              <dt className="text-muted">Correo</dt><dd className="m-0 break-words"><a href={`mailto:${s.correo}?subject=${encodeURIComponent(`Tu solicitud ${s.codigo}`)}`}>{s.correo}</a></dd>
              <dt className="text-muted">Teléfono</dt>
              <dd className="m-0">
                <a href={`tel:${s.telefono.replace(/[^\d+]/g, '')}`}>{s.telefono}</a>
                {' · '}
                <a href={`https://wa.me/${whatsapp(s.telefono)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              </dd>
              {filas.map(([k, v]) => (
                <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="m-0">{v}</dd></div>
              ))}
            </dl>
            <h3 className="mt-5 mb-2 font-display text-sm font-black uppercase">{s.tipo === 'alquiler' ? 'Descripción' : 'Mensaje'}</h3>
            <p className="m-0 whitespace-pre-wrap">{s.descripcion}</p>
          </section>

          <section className="border border-line bg-white p-6 shadow-card">
            <h2 className="m-0 mb-4 font-display text-lg font-black uppercase">Historial</h2>
            <ol className="m-0 flex list-none flex-col gap-4 p-0">
              {historial.map((h) => (
                <li key={h.id} className={`border-l-4 pl-4 ${h.esInterna ? 'border-amber-400' : 'border-zinc-300'}`}>
                  <div className="text-sm text-muted">
                    {fechaHora(h.creadaEn)} · {h.usuario ?? 'Sitio web'}
                  </div>
                  <div className="font-semibold">
                    {ACCION_EVENTO[h.accion] ?? h.accion}
                    {h.aEstado && h.deEstado && <span className="font-normal text-muted"> · {ESTADO_LABEL[h.deEstado]} → {ESTADO_LABEL[h.aEstado]}</span>}
                    {h.esInterna && <span className="ml-2 bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">Interna</span>}
                    {h.correoEnviado === true && <span className="ml-2 text-xs font-semibold text-emerald-700">Correo enviado</span>}
                    {h.correoEnviado === false && <span className="ml-2 text-xs font-semibold text-red-700">Correo no enviado</span>}
                  </div>
                  {h.mensaje && <p className="m-0 mt-1 whitespace-pre-wrap text-zinc-700">{h.mensaje}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section aria-label="Acciones" className="flex flex-col gap-3 border-t-4 border-brand bg-white p-6 shadow-frame lg:sticky lg:top-6">
          <h2 className="m-0 font-display text-lg font-black uppercase">Acciones</h2>
          {acciones.length === 0 && <p className="m-0 text-muted">No hay acciones disponibles para tu rol en este estado.</p>}
          {abierta ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                ejecutar(abierta, mensaje)
              }}
              className="flex flex-col gap-3"
            >
              <label htmlFor="mensaje" className="font-semibold">
                {abierta === 'nota' ? 'Nota interna (solo la ve el equipo)' : `Mensaje para ${s.nombre} (se envía por correo)`}
              </label>
              <textarea id="mensaje" rows={6} required minLength={3} value={mensaje} onChange={(e) => setMensaje(e.target.value)} className={`${claseInput()} h-auto py-3`} autoFocus />
              <div className="flex flex-wrap gap-2">
                <Boton type="submit" variante={abierta === 'rechazar' ? 'peligro' : 'oscuro'} disabled={enviando || mensaje.trim().length < 3}>
                  {enviando ? 'Guardando…' : REGLAS[abierta].correo ? `${ACCION_LABEL[abierta]} y enviar` : 'Guardar nota'}
                </Boton>
                <Boton type="button" variante="borde" onClick={() => setAbierta(null)}>Cancelar</Boton>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-2">
              {acciones.map((a) => {
                const conMensaje = REGLAS[a].correo || a === 'nota'
                const variante = a === 'aprobar' ? 'marca' : a === 'rechazar' ? 'peligro' : a === 'nota' ? 'borde' : 'oscuro'
                return (
                  <Boton
                    key={a}
                    type="button"
                    variante={variante}
                    disabled={enviando}
                    onClick={() => {
                      if (conMensaje) {
                        setAbierta(a)
                        setMensaje(BORRADOR[a] ?? '')
                      } else {
                        ejecutar(a)
                      }
                    }}
                  >
                    {ACCION_LABEL[a]}
                  </Boton>
                )
              })}
            </div>
          )}
          <p className="m-0 text-[13px] text-muted">Las respuestas de la persona llegan al Gmail de Equinoccio.</p>
        </section>
      </div>
    </div>
  )
}

