import mock from '../../assets/equinoccio-mock.png'

type Props = {
  /** Etiqueta del marcador: qué foto va aquí y con qué proporción. */
  label: string
  alt: string
  src?: string
  ratio?: string
  tint?: string
  className?: string
  imgWidth?: string
}

/**
 * Marcador de foto. Mientras no haya fotos reales muestra la imagen de muestra
 * con una etiqueta que dice qué va en ese lugar.
 */
export function PhotoSlot({
  label,
  alt,
  src = mock,
  ratio = 'aspect-[3/2]',
  tint = 'bg-white',
  className = '',
  imgWidth = 'w-2/3',
}: Props) {
  return (
    <figure className={`relative m-0 flex items-center justify-center overflow-hidden ${ratio} ${tint} ${className}`}>
      <img src={src} alt={alt} className={`${imgWidth} h-auto`} loading="lazy" decoding="async" />
      <figcaption className="absolute bottom-0 left-0 bg-ink px-3 py-2 font-display text-[11px] font-extrabold tracking-[0.12em] text-white uppercase">
        {label}
      </figcaption>
    </figure>
  )
}
