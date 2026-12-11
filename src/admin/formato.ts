export const fechaHora = (iso: string) =>
  new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Guayaquil' }).format(new Date(iso))
export const fechaCorta = (iso: string) =>
  new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))


/** Número para wa.me: quita símbolos y convierte 09… de Ecuador a 5939…. */
export function whatsapp(tel: string) {
  const n = tel.replace(/\D/g, '')
  return n.startsWith('0') ? `593${n.slice(1)}` : n
}
