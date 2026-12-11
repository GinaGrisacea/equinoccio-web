import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Footer } from './Footer'
import { Header } from './Header'
import { TopBar } from './TopBar'

/** Al cambiar de ruta: lleva al ancla (#seccion) si la hay, o arriba. */
function useScrollToHash() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
}

export function Layout() {
  useScrollToHash()
  const { pathname } = useLocation()
  return (
    <div className="min-w-[320px]">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>
      <TopBar />
      <Header />
      <main id="contenido">
        <Outlet />
      </main>
      <Footer withContact={pathname !== '/'} />
    </div>
  )
}
