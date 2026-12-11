import { ButtonLink } from '../../components/ui/Button'
import { Eyebrow, SectionTitle } from '../../components/ui/Eyebrow'
import { PhotoSlot } from '../../components/ui/PhotoSlot'

// Eventos de ejemplo. En el módulo de cartelera esta lista vendrá del calendario de Luma.
const eventos = [
  { fecha: '18 ene · 19:30', tipo: 'Taller', color: 'bg-brand', tint: 'bg-rose-50', titulo: 'Lorem ipsum dolor', texto: 'Consectetur adipiscing elit, sed do eiusmod tempor incididunt.' },
  { fecha: '25 ene · 20:00', tipo: 'Obra escénica', color: 'bg-fuchsia', tint: 'bg-fuchsia-50', titulo: 'Sit amet consectetur', texto: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco.' },
  { fecha: '1 feb · 18:00', tipo: 'Capacitación', color: 'bg-amber-700', tint: 'bg-orange-50', titulo: 'Adipiscing elit sed', texto: 'Duis aute irure dolor in reprehenderit in voluptate velit.' },
]

export function Cartelera() {
  return (
    <section id="cartelera" aria-labelledby="cartelera-titulo" className="border-y border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-[40em] flex-col gap-2.5">
            <Eyebrow>Cartelera</Eyebrow>
            <SectionTitle id="cartelera-titulo">Próximos eventos</SectionTitle>
            <p className="m-0 text-muted">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Las fechas y entradas se gestionan en Luma.</p>
          </div>
          <a href="#cartelera" className="border-b-[3px] border-orange py-1.5 font-display text-xs font-extrabold tracking-[0.14em] text-ink uppercase no-underline">
            Ver calendario completo →
          </a>
        </div>
        <ul className="m-0 grid list-none gap-7 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {eventos.map((e) => (
            <li key={e.titulo}>
              <article className="flex h-full flex-col border border-line bg-white shadow-card">
                <div className="relative">
                  <PhotoSlot label={e.tipo} alt="Imagen provisional del evento" ratio="aspect-[16/10]" tint={e.tint} imgWidth="w-[62%] h-auto" />
                  <span className="absolute top-0 left-0 bg-ink px-3 py-2 font-display text-[11px] font-extrabold tracking-[0.12em] text-white uppercase">{e.fecha}</span>
                </div>
                <div className="flex grow flex-col gap-2.5 p-5.5">
                  <h3 className="m-0 font-display text-xl leading-tight font-extrabold uppercase">{e.titulo}</h3>
                  <p className="m-0 text-[15px] text-muted">{e.texto}</p>
                  <ButtonLink to="#cartelera" size="sm" className="mt-auto self-start">Inscribirme</ButtonLink>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] text-muted">Eventos de ejemplo: en el sitio real esta lista se carga desde el calendario de Luma.</p>
      </div>
    </section>
  )
}
