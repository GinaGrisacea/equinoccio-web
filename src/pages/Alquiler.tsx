import { ButtonLink } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Eyebrow'

// Módulo 4 (formulario de solicitudes + panel). Por ahora, página provisional.
export function Alquiler() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-20">
      <Eyebrow>Próximamente</Eyebrow>
      <h1 className="m-0 font-display text-[clamp(34px,4.5vw,52px)] leading-none font-black uppercase">Alquiler de sala</h1>
      <p className="m-0 max-w-[44em] text-lg text-zinc-600">
        Aquí irá el formulario de solicitud de alquiler aprobado en la maqueta. Mientras tanto, escríbenos por WhatsApp.
      </p>
      <ButtonLink to="https://wa.me/593984514064" variant="whatsapp" size="sm" className="self-start">Escríbenos por WhatsApp</ButtonLink>
    </section>
  )
}
