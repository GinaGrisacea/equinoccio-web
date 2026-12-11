import type { RouteObject } from 'react-router'
import { Layout } from '../components/layout/Layout'
import { Alquiler } from '../pages/Alquiler'
import { Home } from '../pages/Home'
import { NotFound } from '../pages/NotFound'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'alquiler', element: <Alquiler /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
