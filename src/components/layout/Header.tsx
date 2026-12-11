import { Link, useLocation } from 'react-router'
import logo from '../../assets/equinoccio-mock.png'
import { nav } from '../../data/site'
import { ButtonLink } from '../ui/Button'

/**
 * Cabecera fija. En pantallas angostas el menú baja de línea y se alinea a la
 * derecha; el logo se queda a la izquierda (decisión de Gina, 10 dic.).
 */
export function Header() {
  const { pathname } = useLocation()
  return (
    <header className="relative z-20 md:sticky md:top-0 border-b border-line bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-end gap-x-7 gap-y-3 px-6 py-3">
        <Link to="/" className="mr-auto flex items-center" aria-label="Equinoccio Artes, ir al inicio">
          <img src={logo} alt="" className="h-[52px] w-auto" width={86} height={52} />
        </Link>
        <nav aria-label="Principal" className="flex flex-auto flex-wrap justify-end gap-x-6 gap-y-1">
          {nav.map((item) => {
            const active = item.to === pathname
            const cls = `py-3 font-display text-xs font-extrabold tracking-[0.12em] uppercase no-underline hover:text-brand ${
              active ? 'border-b-[3px] border-brand text-brand' : 'text-ink'
            }`
            return item.to.startsWith('#') ? (
              <a key={item.label} href={item.to} className={cls}>
                {item.label}
              </a>
            ) : (
              <Link key={item.label} to={item.to} className={cls} aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            )
          })}
        </nav>
        <ButtonLink to="/#cartelera" variant="brand" size="sm">
          Reservar
        </ButtonLink>
      </div>
    </header>
  )
}
