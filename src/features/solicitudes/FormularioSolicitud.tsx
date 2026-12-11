import {
  AFORO_MAXIMO,
  DESCRIPCION_MAX,
  FRECUENCIAS,
  TIPOS_ACTIVIDAD,
  crearEsquemaSolicitud,
  erroresPorCampo,
  hoyISO,
  type TipoSolicitud,
} from '@equinoccio/shared'
import { useRef, useState, type FormEvent } from 'react'
import { Campo } from '../../components/ui/Campo'
import { claseInput, describedBy } from '../../components/ui/campo-utils'
import { ApiError, api } from '../../lib/api'
import { useBorrador } from './useBorrador'

const VACIO = {
  tipo: 'alquiler' as TipoSolicitud,
  nombre: '',
  correo: '',
  telefono: '',
  fecha: '',
  horaInicio: '',
  horaFin: '',
  incluyeMontaje: false,
  frecuencia: '',
  actividad: '',
  asistentes: '',
  descripcion: '',
  mensaje: '',
  consentimiento: false,
  sitioWeb: '',
}
type Datos = typeof VACIO

const ORDEN = ['nombre', 'correo', 'telefono', 'fecha', 'horaInicio', 'horaFin', 'frecuencia', 'actividad', 'asistentes', 'descripcion', 'mensaje', 'consentimiento']

type Fase = { tipo: 'editando' } | { tipo: 'enviando' } | { tipo: 'enviada'; codigo: string } | { tipo: 'error'; mensaje: string }

export function FormularioSolicitud({ aforo = AFORO_MAXIMO }: { aforo?: number }) {
  const [d, setD, limpiar] = useBorrador<Datos>('equinoccio:solicitud', VACIO)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [fase, setFase] = useState<Fase>({ tipo: 'editando' })
  const resumenRef = useRef<HTMLDivElement>(null)
  const exitoRef = useRef<HTMLHeadingElement>(null)

  const set = <K extends keyof Datos>(k: K, v: Datos[K]) => {
    setD((prev) => ({ ...prev, [k]: v }))
    if (errores[k as string])
      setErrores((prev) => {
        const resto = { ...prev }
        delete resto[k as string]
        return resto
      })
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const cuerpo =
      d.tipo === 'alquiler'
        ? { tipo: d.tipo, nombre: d.nombre, correo: d.correo, telefono: d.telefono, fecha: d.fecha, horaInicio: d.horaInicio, horaFin: d.horaFin, incluyeMontaje: d.incluyeMontaje, frecuencia: d.frecuencia, actividad: d.actividad, asistentes: d.asistentes, descripcion: d.descripcion, consentimiento: d.consentimiento, sitioWeb: d.sitioWeb }
        : { tipo: d.tipo, nombre: d.nombre, correo: d.correo, telefono: d.telefono, mensaje: d.mensaje, consentimiento: d.consentimiento, sitioWeb: d.sitioWeb }

    const r = crearEsquemaSolicitud({ aforo, hoy: hoyISO() }).safeParse(cuerpo)
    if (!r.success) {
      setErrores(erroresPorCampo(r.error))
      setFase({ tipo: 'editando' })
      requestAnimationFrame(() => resumenRef.current?.focus())
      return
    }
    setErrores({})
    setFase({ tipo: 'enviando' })
    try {
      const { codigo } = await api<{ codigo: string }>('/solicitudes', { body: cuerpo })
      limpiar()
      setFase({ tipo: 'enviada', codigo })
      requestAnimationFrame(() => exitoRef.current?.focus())
    } catch (err) {
      const ae = err as ApiError
      if (ae.campos) {
        setErrores(ae.campos)
        setFase({ tipo: 'editando' })
        requestAnimationFrame(() => resumenRef.current?.focus())
      } else {
        setFase({ tipo: 'error', mensaje: ae.message })
        requestAnimationFrame(() => resumenRef.current?.focus())
      }
    }
  }

  if (fase.tipo === 'enviada') {
    return (
      <div role="status" className="flex flex-col gap-4 border border-line bg-white p-10 shadow-frame">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-50" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
        </span>
        <h2 ref={exitoRef} tabIndex={-1} className="m-0 font-display text-3xl font-black uppercase outline-none">Solicitud enviada</h2>
        <p className="m-0 text-lg">
          Tu número de solicitud es <strong>{fase.codigo}</strong>. Te enviamos un correo de confirmación con una copia de los datos.
        </p>
        <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-zinc-600">
          <li>Revisamos la disponibilidad de la fecha.</li>
          <li>Te respondemos por correo, normalmente en 2 días hábiles.</li>
          <li>Si hace falta más información, te escribiremos desde el mismo correo.</li>
        </ol>
        <button
          type="button"
          onClick={() => setFase({ tipo: 'editando' })}
          className="mt-2 cursor-pointer self-start border-2 border-ink bg-white px-6 py-3.5 font-display text-xs font-extrabold tracking-[0.14em] uppercase"
        >
          Enviar otra solicitud
        </button>
      </div>
    )
  }

  const enviando = fase.tipo === 'enviando'
  const hayErrores = Object.keys(errores).length > 0
  const primerError = ORDEN.find((k) => errores[k])
  const err = (k: string) => errores[k]
  const input = (k: keyof Datos, extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> = {}, ayuda = false) => ({
    id: `f-${k}`,
    name: k,
    value: String(d[k]),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value as never),
    'aria-invalid': err(k) ? true : undefined,
    'aria-describedby': describedBy(`f-${k}`, err(k), ayuda),
    className: claseInput(err(k)),
    ...extra,
  })
  const legend = 'float-left mb-3.5 w-full p-0 font-display text-xl font-black uppercase'

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-7 border border-line bg-white p-[clamp(20px,3vw,36px)] shadow-card" aria-busy={enviando}>
      <div ref={resumenRef} tabIndex={-1} className="outline-none">
        {fase.tipo === 'error' && (
          <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3.5 text-[15px] text-red-800">
            <strong>No pudimos enviar tu solicitud.</strong> {fase.mensaje} Tus datos siguen aquí, no se perdió nada.
          </div>
        )}
        {hayErrores && (
          <div role="alert" className="border border-orange-200 bg-orange-50 px-4 py-3.5 text-[15px] text-orange-900">
            <strong>Revisa los campos marcados.</strong> Hay {Object.keys(errores).length === 1 ? 'un dato' : 'datos'} que falta{Object.keys(errores).length === 1 ? '' : 'n'} o no es válido.{' '}
            {primerError && (
              <a href={`#f-${primerError}`} className="font-semibold text-orange-900 underline">
                Ir al primero
              </a>
            )}
          </div>
        )}
      </div>

      <fieldset className="m-0 border-0 p-0">
        <legend className={legend}>¿Qué necesitas?</legend>
        <div className="clear-both flex flex-wrap gap-2.5" role="radiogroup">
          {(
            [
              ['alquiler', 'Alquiler de sala'],
              ['consulta', 'Otra consulta'],
            ] as const
          ).map(([v, l]) => (
            <label
              key={v}
              className={`flex min-h-11 cursor-pointer items-center gap-2 border-2 px-4.5 text-[15px] font-semibold ${d.tipo === v ? 'border-ink bg-zinc-50' : 'border-line'}`}
            >
              <input type="radio" name="tipo" value={v} checked={d.tipo === v} onChange={() => set('tipo', v)} className="accent-brand" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="m-0 border-0 p-0">
        <legend className={legend}>1. Tus datos</legend>
        <div className="clear-both grid gap-4.5">
          <Campo id="f-nombre" label="Nombre completo o razón social" requerido error={err('nombre')}>
            <input type="text" autoComplete="name" {...input('nombre')} />
          </Campo>
          <div className="grid gap-4.5 sm:grid-cols-2">
            <Campo id="f-correo" label="Correo" requerido error={err('correo')} ayuda="Te responderemos a este correo.">
              <input type="email" autoComplete="email" inputMode="email" {...input('correo', {}, true)} />
            </Campo>
            <Campo id="f-telefono" label="Teléfono / WhatsApp" requerido error={err('telefono')}>
              <input type="tel" autoComplete="tel" placeholder="+593 99 999 9999" {...input('telefono')} />
            </Campo>
          </div>
        </div>
      </fieldset>

      {d.tipo === 'alquiler' ? (
        <>
          <fieldset className="m-0 border-0 p-0">
            <legend className={legend}>2. Fecha y horario</legend>
            <div className="clear-both grid gap-4.5">
              <div className="grid gap-4.5 sm:grid-cols-3">
                <Campo id="f-fecha" label="Fecha" requerido error={err('fecha')}>
                  <input type="date" min={hoyISO()} {...input('fecha')} />
                </Campo>
                <Campo id="f-horaInicio" label="Hora de inicio" requerido error={err('horaInicio')}>
                  <input type="time" {...input('horaInicio')} />
                </Campo>
                <Campo id="f-horaFin" label="Hora de fin" requerido error={err('horaFin')}>
                  <input type="time" {...input('horaFin')} />
                </Campo>
              </div>
              <label htmlFor="f-montaje" className="flex cursor-pointer items-center gap-3 text-[15px]">
                <input id="f-montaje" type="checkbox" checked={d.incluyeMontaje} onChange={(e) => set('incluyeMontaje', e.target.checked)} className="h-5 w-5 accent-brand" />
                El horario incluye montaje y desmontaje
              </label>
              <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" aria-describedby={err('frecuencia') ? 'f-frecuencia-error' : undefined}>
                <legend className="mb-2 p-0 text-[15px] font-semibold">
                  Frecuencia<span aria-hidden="true" className="text-brand"> *</span>
                </legend>
                <div className="flex flex-wrap gap-2.5">
                  {FRECUENCIAS.map((f, i) => (
                    <label
                      key={f.id}
                      className={`flex min-h-11 cursor-pointer items-center gap-2 border-2 px-4.5 text-[15px] font-semibold ${
                        d.frecuencia === f.id ? 'border-ink bg-zinc-50' : err('frecuencia') ? 'border-red-600' : 'border-line'
                      }`}
                    >
                      <input
                        id={i === 0 ? 'f-frecuencia' : undefined}
                        type="radio"
                        name="frecuencia"
                        value={f.id}
                        checked={d.frecuencia === f.id}
                        onChange={() => set('frecuencia', f.id)}
                        className="accent-brand"
                      />
                      {f.label}
                    </label>
                  ))}
                </div>
                {err('frecuencia') && <span id="f-frecuencia-error" className="text-sm text-red-700">{err('frecuencia')}</span>}
              </fieldset>
            </div>
          </fieldset>

          <fieldset className="m-0 border-0 p-0">
            <legend className={legend}>3. Tu actividad</legend>
            <div className="clear-both grid gap-4.5">
              <div className="grid gap-4.5 sm:grid-cols-2">
                <Campo id="f-actividad" label="Tipo de actividad" requerido error={err('actividad')}>
                  <select
                    id="f-actividad"
                    value={d.actividad}
                    onChange={(e) => set('actividad', e.target.value)}
                    aria-invalid={err('actividad') ? true : undefined}
                    aria-describedby={describedBy('f-actividad', err('actividad'))}
                    className={claseInput(err('actividad'))}
                  >
                    <option value="">Elige una opción</option>
                    {TIPOS_ACTIVIDAD.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </Campo>
                <Campo id="f-asistentes" label="Número estimado de asistentes" requerido error={err('asistentes')} ayuda={`Aforo máximo: ${aforo} personas.`}>
                  <input type="number" min={1} max={aforo} inputMode="numeric" {...input('asistentes', {}, true)} />
                </Campo>
              </div>
              <Campo
                id="f-descripcion"
                label="Descripción breve"
                requerido
                error={err('descripcion')}
                ayuda={
                  <span className="flex justify-between gap-3">
                    <span>Cuéntanos en qué consiste, para verificar que cumple las normas del lugar.</span>
                    <span className="whitespace-nowrap">{d.descripcion.length} / {DESCRIPCION_MAX}</span>
                  </span>
                }
              >
                <textarea
                  id="f-descripcion"
                  rows={5}
                  maxLength={DESCRIPCION_MAX}
                  value={d.descripcion}
                  onChange={(e) => set('descripcion', e.target.value)}
                  aria-invalid={err('descripcion') ? true : undefined}
                  aria-describedby={describedBy('f-descripcion', err('descripcion'), true)}
                  className={`${claseInput(err('descripcion'))} h-auto resize-y py-3`}
                />
              </Campo>
            </div>
          </fieldset>
        </>
      ) : (
        <fieldset className="m-0 border-0 p-0">
          <legend className={legend}>2. Tu consulta</legend>
          <div className="clear-both">
            <Campo id="f-mensaje" label="Mensaje" requerido error={err('mensaje')}>
              <textarea
                id="f-mensaje"
                rows={6}
                maxLength={DESCRIPCION_MAX}
                value={d.mensaje}
                onChange={(e) => set('mensaje', e.target.value)}
                aria-invalid={err('mensaje') ? true : undefined}
                aria-describedby={describedBy('f-mensaje', err('mensaje'))}
                className={`${claseInput(err('mensaje'))} h-auto resize-y py-3`}
              />
            </Campo>
          </div>
        </fieldset>
      )}

      {/* Trampa para bots: invisible para personas y lectores de pantalla */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="f-sitioWeb">Sitio web</label>
        <input id="f-sitioWeb" type="text" tabIndex={-1} autoComplete="off" value={d.sitioWeb} onChange={(e) => set('sitioWeb', e.target.value)} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-consentimiento" className="flex cursor-pointer items-start gap-3 text-[15px]">
          <input
            id="f-consentimiento"
            type="checkbox"
            checked={d.consentimiento}
            onChange={(e) => set('consentimiento', e.target.checked)}
            aria-invalid={err('consentimiento') ? true : undefined}
            aria-describedby={describedBy('f-consentimiento', err('consentimiento'))}
            className="mt-0.5 h-5 w-5 shrink-0 accent-brand"
          />
          <span>Acepto el aviso de privacidad y que Equinoccio guarde estos datos para responder mi solicitud. *</span>
        </label>
        {err('consentimiento') && <span id="f-consentimiento-error" className="text-sm text-red-700">{err('consentimiento')}</span>}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={enviando}
          className={`min-h-12 cursor-pointer border-0 px-8 py-4.5 font-display text-[13px] font-extrabold tracking-[0.14em] text-white uppercase shadow-lg ${
            enviando ? 'cursor-wait bg-zinc-400' : 'bg-ink'
          }`}
        >
          {enviando ? 'Enviando…' : 'Enviar solicitud'}
        </button>
        <span className="text-[13px] text-muted">Los campos con * son obligatorios.</span>
      </div>
    </form>
  )
}
