import type { ReactNode } from 'react'

type Props = {
  id: string
  label: string
  requerido?: boolean
  error?: string
  ayuda?: ReactNode
  children: ReactNode
  className?: string
}

/** Etiqueta + control + ayuda + error, enlazados con aria-describedby. */
export function Campo({ id, label, requerido, error, ayuda, children, className = '' }: Props) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
        {requerido && <span aria-hidden="true" className="text-brand"> *</span>}
      </label>
      {children}
      {ayuda && <div id={`${id}-ayuda`} className="text-[13px] text-muted">{ayuda}</div>}
      {error && (
        <span id={`${id}-error`} className="text-sm text-red-700">
          {error}
        </span>
      )}
    </div>
  )
}
