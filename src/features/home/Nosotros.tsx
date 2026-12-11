import { Eyebrow, SectionTitle } from '../../components/ui/Eyebrow'
import { PhotoSlot } from '../../components/ui/PhotoSlot'

export function Nosotros() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-22 md:grid-cols-2">
      <div className="relative w-full max-w-[460px] justify-self-center p-4">
        <div aria-hidden="true" className="absolute inset-[0_24px_24px_0] -rotate-3 bg-[repeating-linear-gradient(45deg,var(--color-orange)_0_2px,transparent_2px_14px)]" />
        <PhotoSlot label="Quiénes somos · 4:5" alt="Imagen provisional de Quiénes somos" ratio="aspect-[4/5]" imgWidth="w-4/5 h-auto" className="rotate-2 border-[6px] border-white shadow-frame" />
      </div>
      <div className="flex flex-col gap-4.5">
        <Eyebrow>Nosotros</Eyebrow>
        <SectionTitle id="nosotros-titulo">Quiénes somos</SectionTitle>
        <p className="m-0 text-[17px] text-zinc-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
        <p className="m-0 text-[17px] text-zinc-600">Realizamos actividades y talleres artísticos, culturales y de capacitación, y producimos obras escénicas.</p>
        <dl className="mt-2 grid grid-cols-2 gap-4">
          {[['Fundación', '[Año]', 'border-brand'], ['Dirección', '[Nombre]', 'border-orange']].map(([k, v, c]) => (
            <div key={k} className={`border-l-4 pl-3.5 ${c}`}>
              <dt className="font-display text-[11px] font-extrabold tracking-[0.14em] text-muted uppercase">{k}</dt>
              <dd className="m-0 font-display text-[26px] font-black">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
