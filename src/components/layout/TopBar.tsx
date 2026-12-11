import { site } from '../../data/site'

export function TopBar() {
  return (
    <div className="bg-ink text-xs font-semibold tracking-[0.08em] text-zinc-300 uppercase">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-end gap-x-6 gap-y-1.5 px-6 py-2.5">
        <span className="mr-auto">
          {site.direccionCorta} · <a href={site.telefonoHref} className="text-zinc-300 no-underline hover:text-white">{site.telefono}</a>
        </span>
        <ul className="m-0 flex list-none flex-wrap justify-end gap-x-3.5 gap-y-0.5 p-0">
          {site.redes.map((r) => (
            <li key={r.nombre}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-zinc-300 no-underline hover:text-white">
                {r.nombre}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
