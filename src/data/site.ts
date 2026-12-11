// Datos reales de la empresa (confirmados por Gina, dic. 2026)
export const site = {
  nombre: 'Equinoccio Artes',
  sector: 'Cultura y capacitación',
  ciudad: 'Cuenca, Ecuador',
  direccion: 'Calle del Batán 3-17 y Guayas, Cuenca, Ecuador',
  direccionCorta: 'Calle del Batán 3-17 y Guayas · Cuenca',
  telefono: '098 451 4064',
  telefonoHref: 'tel:+593984514064',
  whatsapp: 'https://wa.me/593984514064',
  correo: 'equinoccioartesvivas@gmail.com',
  horario: '[Horario pendiente]',
  redes: [
    { nombre: 'Instagram', url: 'https://www.instagram.com/equinoccioartes' },
    { nombre: 'Facebook', url: 'https://www.facebook.com/equinoccioartesvivas' },
    { nombre: 'TikTok', url: 'https://www.tiktok.com/@equinoccioartes' },
    { nombre: 'YouTube', url: 'https://www.youtube.com/@equinoccioartesvivasecu' },
  ],
} as const

export const nav = [
  { label: 'Actividades', to: '/#actividades' },
  { label: 'Cartelera', to: '/#cartelera' },
  { label: 'Nosotros', to: '/#nosotros' },
  { label: 'El espacio', to: '/#espacio' },
  { label: 'Alquiler de sala', to: '/alquiler' },
  { label: 'Contacto', to: '#contacto' },
] as const
