import { Cartelera } from '../features/home/Cartelera'
import { Contacto } from '../features/home/Contacto'
import { CtaAlquiler } from '../features/home/CtaAlquiler'
import { Espacio } from '../features/home/Espacio'
import { HeroCarousel } from '../features/home/HeroCarousel'
import { MisionVision } from '../features/home/MisionVision'
import { Nosotros } from '../features/home/Nosotros'

export function Home() {
  return (
    <>
      <HeroCarousel />
      <Cartelera />
      <Nosotros />
      <MisionVision />
      <Espacio />
      <CtaAlquiler />
      <Contacto />
    </>
  )
}
