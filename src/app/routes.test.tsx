import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from './routes'

const renderAt = (path: string) => render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)

describe('rutas', () => {
  it('la portada tiene el menú, el carrusel y el contacto con datos reales', () => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: 'Principal' })
    for (const l of ['Actividades', 'Cartelera', 'Nosotros', 'El espacio', 'Alquiler de sala', 'Contacto']) {
      expect(nav).toHaveTextContent(l)
    }
    expect(screen.getByRole('region', { name: 'Actividades de Equinoccio' })).toBeInTheDocument()
    expect(screen.getAllByText('Calle del Batán 3-17 y Guayas, Cuenca, Ecuador').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/593984514064')
  })

  it('alquiler (carga diferida) muestra el formulario, marca su enlace y el pie lleva el contacto', async () => {
    renderAt('/alquiler')
    expect(await screen.findByRole('button', { name: 'Enviar solicitud' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Alquiler de sala' })).toHaveAttribute('aria-current', 'page')
    expect(document.getElementById('contacto')?.tagName).toBe('FOOTER')
  })

  it('una ruta desconocida muestra 404', () => {
    renderAt('/no-existe')
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
  })
})
