import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HeroCarousel } from '../HeroCarousel'

const renderHero = () =>
  render(
    <MemoryRouter>
      <HeroCarousel intervalMs={6000} />
    </MemoryRouter>,
  )

const titulo = () => screen.getByRole('heading', { level: 1 }).textContent

describe('HeroCarousel', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => vi.useRealTimers())

  it('abre en la primera actividad con contador 01 / 04', () => {
    renderHero()
    expect(titulo()).toContain('Talleres')
    expect(screen.getAllByText('01 / 04').length).toBeGreaterThan(0)
    expect(screen.getByRole('region', { name: 'Actividades de Equinoccio' })).toBeInTheDocument()
  })

  it('avanza y retrocede con las flechas, dando la vuelta', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderHero()
    await user.click(screen.getByRole('button', { name: 'Actividad siguiente' }))
    expect(titulo()).toContain('culturales')
    await user.click(screen.getByRole('button', { name: 'Actividad anterior' }))
    await user.click(screen.getByRole('button', { name: 'Actividad anterior' }))
    expect(titulo()).toContain('escénicas')
  })

  it('salta a una actividad con los puntos', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderHero()
    await user.click(screen.getByRole('button', { name: 'Ir a Capacitación' }))
    expect(titulo()).toContain('capacitación')
    expect(screen.getByRole('button', { name: 'Ir a Capacitación' })).toHaveAttribute('aria-current', 'true')
  })

  it('avanza solo cada 6 segundos y se detiene con Pausar', async () => {
    renderHero()
    act(() => vi.advanceTimersByTime(6000))
    expect(titulo()).toContain('culturales')
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await user.click(screen.getByRole('button', { name: 'Pausar carrusel' }))
    act(() => vi.advanceTimersByTime(20000))
    expect(screen.getByRole('button', { name: 'Reproducir carrusel' })).toBeInTheDocument()
  })

  it('responde a las teclas de flecha', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderHero()
    screen.getByRole('button', { name: 'Actividad siguiente' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(titulo()).toContain('culturales')
    await user.keyboard('{ArrowLeft}')
    expect(titulo()).toContain('Talleres')
  })

  it('no avanza solo si la persona prefiere menos movimiento', () => {
    const original = window.matchMedia
    window.matchMedia = ((q: string) => ({ ...original(q), matches: q.includes('reduce') })) as typeof window.matchMedia
    renderHero()
    act(() => vi.advanceTimersByTime(20000))
    expect(titulo()).toContain('Talleres')
    window.matchMedia = original
  })
})
