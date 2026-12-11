import { ButtonLink } from '../components/ui/Button'

export function NotFound() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-6 py-24">
      <span className="font-display text-7xl font-black text-brand">404</span>
      <h1 className="m-0 font-display text-4xl font-black uppercase">Página no encontrada</h1>
      <p className="m-0 text-zinc-600">La página que buscas no existe o cambió de lugar.</p>
      <ButtonLink to="/">Volver al inicio</ButtonLink>
    </section>
  )
}
