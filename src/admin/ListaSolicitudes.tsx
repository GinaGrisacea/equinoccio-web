import { ESTADOS, ESTADO_LABEL, labelActividad, type Estado } from '@equinoccio/shared'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { claseInput } from '../components/ui/campo-utils'
import { useApi } from './sesion'
import { fechaCorta, fechaHora } from './formato'
import { Aviso, Cargando, EstadoPill } from './ui'

type Fila = {
  id: number
  codigo: string
  tipo: 'alquiler' | 'consulta'
  estado: Estado
  nombre: string
  correo: string
  fecha: string | null
  detalles: Record<string, unknown>
  creadaEn: string
}
type Resp = { solicitudes: Fila[]; total: number; pagina: number; paginas: number; conteos: Partial<Record<Estado, number>> }

export function ListaSolicitudes() {
  const api = useApi()
  const [params, setParams] = useSearchParams()
  const [datos, setDatos] = useState<Resp | null>(null)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState(params.get('q') ?? '')

  const estado = params.get('estado') ?? ''
  const qs = params.toString()
  useEffect(() => {
    const ctrl = new AbortController()
    api<Resp>(`/admin/solicitudes?${qs}`, { signal: ctrl.signal })
      .then((r) => {
        setDatos(r)
        setError('')
      })
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setError(e.message)
      })
    return () => ctrl.abort()
  }, [api, qs])

  const cambiar = (cambios: Record<string, string>) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(cambios)) {
      if (v) p.set(k, v)
      else p.delete(k)
    }
    if (!('pagina' in cambios)) p.delete('pagina')
    setParams(p)
  }

  const abiertas = (['nueva', 'en_revision', 'esperando_respuesta'] as Estado[]).reduce((n, e) => n + (datos?.conteos[e] ?? 0), 0)
  const pestañas: [string, string, number | undefined][] = [
    ['', 'Activas', datos ? abiertas + (datos.conteos.aprobada ?? 0) + (datos.conteos.rechazada ?? 0) : undefined],
    ...ESTADOS.map((e) => [e, ESTADO_LABEL[e], datos?.conteos[e] ?? 0] as [string, string, number]),
    ['todas', 'Todas', undefined],
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="m-0 font-display text-3xl font-black uppercase">Solicitudes</h1>
        <p className="m-0 text-muted">{datos ? `${abiertas} por atender` : ''}</p>
      </div>

      <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {pestañas.map(([v, l, n]) => (
          <button
            key={v || 'activas'}
            type="button"
            onClick={() => cambiar({ estado: v })}
            aria-pressed={estado === v}
            className={`min-h-10 cursor-pointer border-2 px-3.5 text-sm font-semibold ${estado === v ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}
          >
            {l}
            {n !== undefined && <span className="ml-1.5 opacity-70">{n}</span>}
          </button>
        ))}
      </nav>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          cambiar({ q: busqueda.trim() })
        }}
        className="flex flex-wrap gap-3"
      >
        <label className="sr-only" htmlFor="buscar">Buscar</label>
        <input id="buscar" type="search" placeholder="Buscar por nombre, correo o código" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className={`${claseInput()} max-w-md flex-1`} />
        <label className="sr-only" htmlFor="tipo">Tipo</label>
        <select id="tipo" value={params.get('tipo') ?? ''} onChange={(e) => cambiar({ tipo: e.target.value })} className={`${claseInput()} w-auto!`}>
          <option value="">Todos los tipos</option>
          <option value="alquiler">Alquiler de sala</option>
          <option value="consulta">Otra consulta</option>
        </select>
      </form>

      {error && <Aviso>{error}</Aviso>}
      {!datos && !error && <Cargando />}
      {datos && datos.solicitudes.length === 0 && <Aviso tipo="info">No hay solicitudes con estos filtros.</Aviso>}
      {datos && datos.solicitudes.length > 0 && (
        <div className="overflow-x-auto border border-line bg-white shadow-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
            <thead className="bg-zinc-50 font-display text-[11px] tracking-[0.12em] text-muted uppercase">
              <tr>
                {['Código', 'Solicitante', 'Tipo', 'Fecha del evento', 'Estado', 'Recibida'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-extrabold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {datos.solicitudes.map((s) => (
                <tr key={s.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">
                    <Link to={`/admin/solicitudes/${s.id}`}>{s.codigo}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{s.nombre}</div>
                    <div className="text-sm text-muted">{s.correo}</div>
                  </td>
                  <td className="px-4 py-3">{s.tipo === 'alquiler' ? labelActividad(String(s.detalles.actividad)) : 'Consulta'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{s.fecha ? fechaCorta(s.fecha) : '—'}</td>
                  <td className="px-4 py-3"><EstadoPill estado={s.estado} /></td>
                  <td className="px-4 py-3 text-sm whitespace-nowrap text-muted">{fechaHora(s.creadaEn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {datos && datos.paginas > 1 && (
        <nav aria-label="Páginas" className="flex items-center gap-3">
          <button type="button" disabled={datos.pagina <= 1} onClick={() => cambiar({ pagina: String(datos.pagina - 1) })} className="cursor-pointer border-2 border-ink bg-white px-3 py-1.5 disabled:opacity-40">←</button>
          <span>Página {datos.pagina} de {datos.paginas}</span>
          <button type="button" disabled={datos.pagina >= datos.paginas} onClick={() => cambiar({ pagina: String(datos.pagina + 1) })} className="cursor-pointer border-2 border-ink bg-white px-3 py-1.5 disabled:opacity-40">→</button>
        </nav>
      )}
    </div>
  )
}
