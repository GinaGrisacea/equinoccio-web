const items = [
  { n: '01', titulo: 'Misión', borde: 'border-brand', texto: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla facilisi morbi tempus iaculis urna id volutpat lacus laoreet non curabitur gravida arcu ac tortor dignissim.' },
  { n: '02', titulo: 'Visión', borde: 'border-fuchsia', texto: 'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam eaque ipsa quae ab illo inventore veritatis.' },
]

export function MisionVision() {
  return (
    <section id="mision" aria-label="Misión y visión" className="bg-stripes-dark bg-ink text-zinc-50">
      <div className="mx-auto grid max-w-7xl gap-7 px-6 py-22 md:grid-cols-2">
        {items.map((it) => (
          <div key={it.n} className={`flex flex-col gap-3.5 border-t-4 bg-charcoal p-10 shadow-2xl ${it.borde}`}>
            <span className="font-display text-xs font-extrabold tracking-[0.2em] text-orange uppercase">{it.n}</span>
            <h2 className="m-0 font-display text-4xl leading-none font-black uppercase">{it.titulo}</h2>
            <p className="m-0 text-[17px] text-zinc-400">{it.texto}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
