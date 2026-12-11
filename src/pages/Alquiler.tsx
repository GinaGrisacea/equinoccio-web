import { Eyebrow } from '../components/ui/Eyebrow'
import { PhotoSlot } from '../components/ui/PhotoSlot'
import { site } from '../data/site'
import { FormularioSolicitud } from '../features/solicitudes/FormularioSolicitud'

const pasos = [
  ['bg-brand', 'Recibes un correo con tu número de solicitud.'],
  ['bg-orange', 'Revisamos la fecha y tu actividad.'],
  ['bg-fuchsia', 'Te respondemos con la aprobación, el presupuesto o una consulta.'],
]

export function Alquiler() {
  return (
    <>
      <section className="mx-auto flex max-w-7xl flex-col gap-5 px-6 pt-10 pb-2">
        <PhotoSlot
          label="Cabecera · 21:9 panorámica · opcional"
          alt="Imagen provisional de cabecera"
          ratio="aspect-[21/9] max-h-[340px]"
          imgWidth="h-[78%] w-auto max-w-none"
          className="border-[6px] border-white shadow-frame"
        />
        <Eyebrow>Solicitudes</Eyebrow>
        <h1 className="m-0 font-display text-[clamp(34px,4.5vw,52px)] leading-none font-black tracking-tight uppercase">Alquiler de sala</h1>
        <p className="m-0 max-w-[44em] text-lg text-zinc-600">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cuéntanos qué quieres hacer en la sala y te responderemos por correo con disponibilidad y condiciones.
        </p>
      </section>

      <section className="mx-auto flex max-w-7xl flex-wrap items-start gap-8 px-6 pt-6 pb-18">
        <div className="min-w-0 flex-[999_1_560px]">
          <FormularioSolicitud />
        </div>
        <aside className="flex flex-[1_1_300px] flex-col gap-5">
          <div className="flex flex-col gap-3.5 border-t-4 border-brand bg-ink p-7 text-zinc-50 shadow-frame">
            <h2 className="m-0 font-display text-xl font-black uppercase">Qué pasa después</h2>
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {pasos.map(([c, t], i) => (
                <li key={t} className="flex gap-3">
                  <span className={`grid h-7 w-7 flex-none place-items-center rounded-full text-sm font-bold ${c}`}>{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col gap-2.5 border border-line bg-white p-6 shadow-card">
            <h2 className="m-0 font-display text-lg font-black uppercase">Condiciones</h2>
            <p className="m-0 text-[15px] text-zinc-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
            <a href="/#espacio" className="font-semibold">Ver ficha técnica del espacio</a>
          </div>
          <p className="m-0 text-[15px] text-zinc-600">
            ¿Dudas? Escríbenos a <a href={`mailto:${site.correo}`} className="break-words">{site.correo}</a>, llama al{' '}
            <a href={site.telefonoHref}>{site.telefono}</a> o{' '}
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">escríbenos por WhatsApp</a>.
          </p>
        </aside>
      </section>
    </>
  )
}
