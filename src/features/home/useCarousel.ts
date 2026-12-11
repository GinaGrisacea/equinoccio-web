import { useCallback, useEffect, useState } from 'react'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * Estado del carrusel: índice actual, avance automático y pausa.
 * El avance automático no arranca si la persona prefiere menos movimiento.
 */
export function useCarousel(count: number, intervalMs = 6000) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [hovered, setHovered] = useState(false)

  const goTo = useCallback((n: number) => setIndex(((n % count) + count) % count), [count])
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count])
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count])

  const running = playing && !hovered
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(next, intervalMs)
    return () => window.clearInterval(id)
  }, [running, next, intervalMs, index])

  return { index, goTo, next, prev, playing, setPlaying, running, setHovered }
}
