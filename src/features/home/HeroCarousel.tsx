import type { KeyboardEvent } from 'react'
import { ButtonLink } from '../../components/ui/Button'
import { activities } from '../../data/activities'
import { useCarousel } from './useCarousel'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Portada: carrusel de actividades (requisito del 10 dic.).
 * Accesible: flechas, puntos, botón de pausa, teclado (← →) y anuncio de la diapositiva.
 */
export function HeroCarousel({ intervalMs = 6000 }: { intervalMs?: number }) {
  const total = activities.length
  const { index, goTo, next, prev, playing, setPlaying, running, setHovered } = useCarousel(total, intervalMs)
  const cur = activities[index]
  const counter = `${pad(index + 1)} / ${pad(total)}`

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      next()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prev()
    }
  }

  const roundBtn =
    'grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-ink bg-white text-lg font-bold text-ink transition-colors hover:bg-ink hover:text-white'

  return (
    <section id="inicio" className="relative overflow-hidden bg-surface">
      <div
        aria-hidden="true"
        className="text-outline pointer-events-none absolute -bottom-10 -left-5 font-display text-[clamp(120px,17vw,220px)] leading-none font-black tracking-tighter whitespace-nowrap"
      >
        EQUINOCCIO
      </div>

      <div
        id="actividades"
        className="relative mx-auto flex max-w-7xl flex-wrap items-center gap-x-4.5 gap-y-2 px-6 pt-7 font-display text-[11px] font-extrabold tracking-[0.2em] text-muted uppercase"
      >
        <span className="h-[3px] w-8 bg-brand" aria-hidden="true" />
        <span>Nuestras actividades</span>
        <span className="text-ink">{activities.map((a) => a.corto).join(' · ')}</span>
      </div>

      <div
        role="region"
        aria-roledescription="carrusel"
        aria-label="Actividades de Equinoccio"
        onKeyDown={onKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovered(false)
        }}
        className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pt-9 pb-22 lg:grid-cols-2"
      >
        <div className="flex flex-col gap-6">
        <div
          role="group"
          aria-roledescription="diapositiva"
          aria-label={`${index + 1} de ${total}: ${cur.corto}`}
          aria-live={running ? 'off' : 'polite'}
          className="flex flex-col gap-5.5"
        >
          <span className="font-display text-xs font-extrabold tracking-[0.2em] text-brand uppercase">{cur.eyebrow}</span>
          <h1 className="m-0 font-display text-[clamp(40px,6vw,84px)] leading-[0.95] font-black tracking-tighter uppercase">
            {cur.titulo}
            <br />
            <span className="bg-gradient-to-r from-brand via-orange to-amber bg-clip-text text-transparent">
              {cur.destacado}
            </span>
          </h1>
          <p className="m-0 max-w-[32em] text-lg text-zinc-600">{cur.texto}</p>
          <div className="mt-1.5 flex flex-wrap gap-3.5">
            <ButtonLink to={cur.href} variant="dark">
              {cur.cta} <span aria-hidden="true">→</span>
            </ButtonLink>
            <ButtonLink to="/alquiler" variant="outline">
              Alquilar la sala
            </ButtonLink>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button type="button" className={roundBtn} onClick={prev} aria-label="Actividad anterior">
            ←
          </button>
          <button type="button" className={roundBtn} onClick={next} aria-label="Actividad siguiente">
            →
          </button>
          <button
            type="button"
            className={roundBtn}
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? 'Pausar carrusel' : 'Reproducir carrusel'}
          >
            <span aria-hidden="true" className="text-sm">{playing ? '❚❚' : '▶'}</span>
          </button>
          <span className="font-display text-[13px] font-extrabold tracking-[0.14em] uppercase" aria-hidden="true">
            {counter} <span className="text-zinc-400">· {cur.corto}</span>
          </span>
          <div className="flex basis-full gap-2">
            {activities.map((a, i) => (
              <button
                key={a.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir a ${a.corto}`}
                aria-current={i === index ? 'true' : undefined}
                className={`h-1.5 cursor-pointer border-0 p-0 transition-all duration-300 ${
                  i === index ? 'w-10 bg-brand' : 'w-4 bg-zinc-300 hover:bg-zinc-400'
                }`}
              />
            ))}
          </div>
        </div>
        </div>

        <div className="relative pt-7 pr-7 pb-10 pl-3">
          <div
            aria-hidden="true"
            className="absolute inset-[0_0_10px_40px] rotate-[4deg] border-4 border-white bg-gradient-to-br from-brand via-orange to-fuchsia shadow-frame"
          />
          <div className="relative aspect-[4/3] -rotate-2 border-[6px] border-white bg-white shadow-frame">
            {activities.map((a, i) => (
              <figure
                key={a.id}
                aria-hidden={i !== index}
                className={`absolute inset-0 m-0 flex items-center justify-center overflow-hidden bg-white transition-opacity duration-700 ${
                  i === index ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img src={a.imagen} alt={i === index ? a.alt : ''} className="h-auto w-[72%]" decoding="async" />
                <figcaption
                  className={`absolute bottom-0 left-0 px-3.5 py-2 font-display text-[11px] font-extrabold tracking-[0.14em] text-white uppercase ${a.color}`}
                >
                  {a.corto} · foto 4:3
                </figcaption>
              </figure>
            ))}
          </div>
          <span className="absolute top-0 right-0 bg-ink px-3.5 py-2.5 font-display text-[13px] font-black tracking-[0.1em] text-white shadow-lg">
            {counter}
          </span>
        </div>

      </div>
    </section>
  )
}
