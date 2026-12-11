import { site } from '../../data/site'

const year = new Date().getFullYear()

/** Pie de página. Fuera de la portada lleva el bloque de contacto (id="contacto"). */
export function Footer({ withContact }: { withContact: boolean }) {
  return (
    <footer id={withContact ? 'contacto' : undefined} className="bg-ink text-sm text-zinc-400">
      {withContact && (
        <div className="mx-auto grid max-w-7xl gap-6 border-b border-zinc-800 px-6 pt-10 pb-8 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="font-display text-lg font-black tracking-wide text-white uppercase">Contacto</span>
            <span>{site.direccion}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <a href={site.telefonoHref} className="text-zinc-300 hover:text-white">{site.telefono}</a>
            <a href={`mailto:${site.correo}`} className="text-zinc-300 hover:text-white">{site.correo}</a>
          </div>
          <div className="flex flex-col items-start gap-1.5">
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:text-white">
              Escríbenos por WhatsApp →
            </a>
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-6 py-9">
        <span className="font-display font-black tracking-widest text-white uppercase">
          {site.nombre}{' '}
          <span className="font-sans font-normal tracking-normal text-zinc-400 normal-case">
            · © {year} · {site.ciudad}
          </span>
        </span>
        <ul className="m-0 flex list-none flex-wrap gap-x-4.5 gap-y-1 p-0">
          {site.redes.map((r) => (
            <li key={r.nombre}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white">
                {r.nombre}
              </a>
            </li>
          ))}
          <li>Aviso de privacidad</li>
        </ul>
      </div>
    </footer>
  )
}
