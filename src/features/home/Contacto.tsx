import { ButtonLink } from '../../components/ui/Button'
import { Eyebrow, SectionTitle } from '../../components/ui/Eyebrow'
import { site } from '../../data/site'

const dt = 'pt-0.5 font-display text-[11px] font-extrabold tracking-[0.14em] text-muted uppercase'

export function Contacto() {
  return (
    <section id="contacto" aria-labelledby="contacto-titulo" className="mx-auto grid max-w-7xl gap-12 px-6 py-22 md:grid-cols-2">
      <div className="flex flex-col gap-5">
        <Eyebrow>Visítanos</Eyebrow>
        <SectionTitle id="contacto-titulo">Contacto y ubicación</SectionTitle>
        <dl className="m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-6 gap-y-3.5">
          <dt className={dt}>Dirección</dt><dd className="m-0">{site.direccion}</dd>
          <dt className={dt}>Horario</dt><dd className="m-0">{site.horario}</dd>
          <dt className={dt}>Correo</dt><dd className="m-0 break-words"><a href={`mailto:${site.correo}`}>{site.correo}</a></dd>
          <dt className={dt}>Teléfono</dt><dd className="m-0"><a href={site.telefonoHref}>{site.telefono}</a></dd>
          <dt className={dt}>Redes</dt>
          <dd className="m-0 flex flex-wrap gap-x-4 gap-y-1">
            {site.redes.map((r) => (
              <a key={r.nombre} href={r.url} target="_blank" rel="noopener noreferrer">{r.nombre}</a>
            ))}
          </dd>
        </dl>
        <ButtonLink to={site.whatsapp} variant="whatsapp" size="sm" className="self-start">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
          </svg>
          Escríbenos por WhatsApp
        </ButtonLink>
      </div>
      <div className="bg-stripes-light flex min-h-[300px] items-center justify-center border-4 border-white shadow-2xl">
        <span className="bg-ink px-4 py-2.5 text-center font-display text-[11px] font-extrabold tracking-[0.12em] text-white uppercase">
          Mapa · Calle del Batán 3-17 y Guayas
        </span>
      </div>
    </section>
  )
}
