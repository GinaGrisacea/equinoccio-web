import { ButtonLink } from '../../components/ui/Button'

export function CtaAlquiler() {
  return (
    <section aria-labelledby="cta-alquiler" className="bg-gradient-to-r from-brand via-orange to-amber text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-16">
        <div className="flex max-w-[40em] flex-col gap-2.5">
          <h2 id="cta-alquiler" className="m-0 font-display text-[clamp(28px,3.6vw,44px)] leading-none font-black tracking-tight uppercase">
            ¿Quieres alquilar la sala?
          </h2>
          <p className="m-0 text-[17px]">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Envíanos tu solicitud y te responderemos con disponibilidad.</p>
        </div>
        <ButtonLink to="/alquiler" variant="dark" className="shadow-xl">
          Solicitar alquiler <span aria-hidden="true">→</span>
        </ButtonLink>
      </div>
    </section>
  )
}
