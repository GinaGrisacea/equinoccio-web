import { NavLink, Outlet } from 'react-router'
import logo from '../assets/equinoccio-mock.png'
import { Login } from './Login'
import { useSesion } from './sesion'
import { Cargando } from './ui'

export function AdminLayout() {
  const { usuario, cargando, salir } = useSesion()
  if (cargando) return <div className="mx-auto max-w-6xl px-6"><Cargando /></div>
  if (!usuario) return <Login />

  const link = ({ isActive }: { isActive: boolean }) =>
    `py-2 font-display text-xs font-extrabold tracking-[0.12em] uppercase no-underline ${isActive ? 'border-b-[3px] border-brand text-brand' : 'text-ink'}`
  return (
    <div className="min-h-screen min-w-[320px] bg-surface">
      <header className="border-b border-line bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-x-6 gap-y-2 px-6 py-3">
          <a href="/" className="mr-auto flex items-center gap-3 no-underline" aria-label="Ir al sitio">
            <img src={logo} alt="" className="h-10 w-auto" />
            <span className="font-display text-sm font-black tracking-wide uppercase">Panel</span>
          </a>
          <nav aria-label="Panel" className="flex flex-wrap gap-x-5">
            <NavLink to="/admin" end className={link}>Solicitudes</NavLink>
            {usuario.rol === 'duena' && <NavLink to="/admin/usuarios" className={link}>Usuarios</NavLink>}
            <NavLink to="/admin/cuenta" className={link}>Mi cuenta</NavLink>
          </nav>
          <span className="text-sm text-muted">
            {usuario.nombre} · {usuario.rol === 'duena' ? 'Dueña' : 'Equipo'}
          </span>
          <button type="button" onClick={salir} className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold underline">
            Salir
          </button>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
