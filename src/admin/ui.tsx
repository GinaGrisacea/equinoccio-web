import { ESTADO_LABEL, type Estado } from '@equinoccio/shared'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

const coloresEstado: Record<Estado, string> = {
  nueva: 'bg-brand text-white',
  en_revision: 'bg-amber-100 text-amber-900',
  esperando_respuesta: 'bg-orange-100 text-orange-900',
  aprobada: 'bg-emerald-100 text-emerald-900',
  rechazada: 'bg-zinc-200 text-zinc-800',
  archivada: 'bg-zinc-100 text-zinc-500',
}

export function EstadoPill({ estado }: { estado: Estado }) {
  return (
    <span className={`inline-block px-2.5 py-1 font-display text-[11px] font-extrabold tracking-[0.08em] whitespace-nowrap uppercase ${coloresEstado[estado]}`}>
      {ESTADO_LABEL[estado]}
    </span>
  )
}

type BotonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: 'oscuro' | 'marca' | 'borde' | 'peligro' }
export function Boton({ variante = 'oscuro', className = '', ...p }: BotonProps) {
  const v = {
    oscuro: 'bg-ink text-white shadow-md',
    marca: 'bg-brand text-white shadow-brand',
    borde: 'border-2 border-ink bg-white text-ink',
    peligro: 'border-2 border-red-700 bg-white text-red-800',
  }[variante]
  return (
    <button
      {...p}
      className={`min-h-11 cursor-pointer px-5 py-2.5 font-display text-xs font-extrabold tracking-[0.12em] uppercase disabled:cursor-not-allowed disabled:opacity-50 ${v} ${className}`}
    />
  )
}

export function Aviso({ tipo = 'error', children }: { tipo?: 'error' | 'ok' | 'info'; children: ReactNode }) {
  const c = { error: 'border-red-200 bg-red-50 text-red-800', ok: 'border-emerald-200 bg-emerald-50 text-emerald-900', info: 'border-zinc-200 bg-zinc-50 text-zinc-700' }[tipo]
  return (
    <div role={tipo === 'error' ? 'alert' : 'status'} className={`border px-4 py-3 text-[15px] ${c}`}>
      {children}
    </div>
  )
}

export function Cargando() {
  return <p role="status" className="py-10 text-muted">Cargando…</p>
}
