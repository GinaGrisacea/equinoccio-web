import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'

type Variant = 'brand' | 'dark' | 'outline' | 'whatsapp'

const base =
  'inline-flex items-center justify-center gap-2.5 font-display font-extrabold uppercase tracking-[0.14em] text-center transition-transform duration-150 hover:-translate-y-0.5 no-underline'

const variants: Record<Variant, string> = {
  brand: 'bg-brand text-white shadow-brand hover:text-white',
  dark: 'bg-ink text-white shadow-lg hover:text-white',
  outline: 'border-2 border-ink bg-white text-ink hover:text-ink',
  whatsapp: 'bg-whatsapp text-white shadow-lg hover:text-white',
}

const sizes = {
  sm: 'px-6 py-3.5 text-xs',
  md: 'px-7 py-4 text-[13px]',
} as const

type Props = {
  to: string
  variant?: Variant
  size?: keyof typeof sizes
  className?: string
  children: ReactNode
} & Omit<ComponentProps<'a'>, 'href' | 'className' | 'children'>

/** Botón-enlace rectangular del diseño Stitch. Usa <Link> para rutas internas y <a> para el resto. */
export function ButtonLink({ to, variant = 'dark', size = 'md', className = '', children, ...rest }: Props) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`
  const external = /^(https?:|mailto:|tel:)/.test(to)
  if (external) {
    return (
      <a href={to} className={cls} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  }
  if (to.startsWith('#')) {
    return (
      <a href={to} className={cls} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={cls} {...rest}>
      {children}
    </Link>
  )
}
