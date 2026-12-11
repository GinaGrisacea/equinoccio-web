import type { ReactNode } from 'react'

export function Eyebrow({ children, className = 'text-brand' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-display text-xs font-extrabold uppercase tracking-[0.2em] ${className}`}>{children}</span>
  )
}

export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="m-0 font-display text-[clamp(32px,4vw,48px)] leading-none font-black tracking-tight uppercase"
    >
      {children}
    </h2>
  )
}
