import type { RouteObject } from 'react-router'
import { Layout } from '../components/layout/Layout'
import { Home } from '../pages/Home'
import { NotFound } from '../pages/NotFound'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      // El formulario (y su validación) se carga solo al abrir /alquiler
      { path: 'alquiler', lazy: async () => ({ Component: (await import('../pages/Alquiler')).Alquiler }) },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    // El panel va en paquetes aparte para no cargarlo en el sitio público
    path: '/admin',
    lazy: async () => ({ Component: (await import('../admin')).AdminRaiz }),
    children: [
      { index: true, lazy: async () => ({ Component: (await import('../admin/ListaSolicitudes')).ListaSolicitudes }) },
      { path: 'solicitudes/:id', lazy: async () => ({ Component: (await import('../admin/DetalleSolicitud')).DetalleSolicitud }) },
      { path: 'usuarios', lazy: async () => ({ Component: (await import('../admin/Usuarios')).Usuarios }) },
      { path: 'cuenta', lazy: async () => ({ Component: (await import('../admin/Cuenta')).Cuenta }) },
    ],
  },
]
