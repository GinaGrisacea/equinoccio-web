import mock from '../assets/equinoccio-mock.png'

export type Activity = {
  id: string
  eyebrow: string
  titulo: string
  destacado: string
  corto: string
  texto: string
  cta: string
  href: string
  imagen: string
  alt: string
  color: string
}

// Textos provisionales (Lorem Ipsum) e imagen de muestra hasta tener material real.
export const activities: Activity[] = [
  {
    id: 'talleres',
    eyebrow: 'Actividad 01 · Talleres',
    titulo: 'Talleres',
    destacado: 'artísticos',
    corto: 'Talleres',
    texto: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet.',
    cta: 'Ver talleres',
    href: '#cartelera',
    imagen: mock,
    alt: 'Imagen provisional: talleres artísticos',
    color: 'bg-brand',
  },
  {
    id: 'cultura',
    eyebrow: 'Actividad 02 · Cultura',
    titulo: 'Actividades',
    destacado: 'culturales',
    corto: 'Cultura',
    texto: 'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.',
    cta: 'Ver agenda',
    href: '#cartelera',
    imagen: mock,
    alt: 'Imagen provisional: actividades culturales',
    color: 'bg-orange',
  },
  {
    id: 'capacitacion',
    eyebrow: 'Actividad 03 · Capacitación',
    titulo: 'Formación y',
    destacado: 'capacitación',
    corto: 'Capacitación',
    texto: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    cta: 'Ver cursos',
    href: '#cartelera',
    imagen: mock,
    alt: 'Imagen provisional: capacitación',
    color: 'bg-amber-700',
  },
  {
    id: 'escena',
    eyebrow: 'Actividad 04 · Escena',
    titulo: 'Obras',
    destacado: 'escénicas',
    corto: 'Obras escénicas',
    texto: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    cta: 'Ver funciones',
    href: '#cartelera',
    imagen: mock,
    alt: 'Imagen provisional: obras escénicas',
    color: 'bg-fuchsia',
  },
]
