import { ButtonLink } from '../../components/ui/Button'
import { Eyebrow, SectionTitle } from '../../components/ui/Eyebrow'
import { PhotoSlot } from '../../components/ui/PhotoSlot'

const datos = [['Aforo', '[000]'], ['Salas', '[0]'], ['Escenario', '[0×0 m]']]
const tints = ['bg-rose-50', 'bg-orange-50', 'bg-fuchsia-50', 'bg-zinc-100']

export function Espacio() {
  return (
    <section id="espacio" aria-labelledby="espacio-titulo" className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-22">
      <div className="grid items-end gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Eyebrow>La sala</Eyebrow>
          <SectionTitle id="espacio-titulo">El espacio</SectionTitle>
          <p className="m-0 text-[17px] text-zinc-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus lacinia odio vitae vestibulum vestibulum, cras venenatis euismod malesuada.</p>
        </div>
        <dl className="m-0 grid grid-cols-3 gap-3">
          {datos.map(([k, v]) => (
            <div key={k} className="border border-line bg-white p-4 shadow-card">
              <dt className="font-display text-[11px] font-extrabold tracking-[0.14em] text-muted uppercase">{k}</dt>
              <dd className="m-0 font-display text-[clamp(18px,2.4vw,26px)] font-black">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {tints.map((t, i) => (
          <PhotoSlot key={t} label={`Galería ${i + 1} · 3:2`} alt={`Foto provisional del espacio ${i + 1}`} tint={t} className="border-4 border-white shadow-xl" />
        ))}
      </div>
      <ButtonLink to="#espacio" variant="outline" size="sm" className="self-start">Descargar ficha técnica (PDF)</ButtonLink>
    </section>
  )
}
