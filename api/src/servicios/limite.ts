/** Límite de intentos en memoria por clave (IP o correo). Suficiente para un solo servidor. */
export class Limitador {
  private golpes = new Map<string, number[]>()
  private max: number
  private ventanaMs: number
  constructor(max: number, ventanaMs: number) {
    this.max = max
    this.ventanaMs = ventanaMs
  }
  permitir(clave: string, ahora = Date.now()) {
    const desde = ahora - this.ventanaMs
    const lista = (this.golpes.get(clave) ?? []).filter((t) => t > desde)
    if (lista.length >= this.max) {
      this.golpes.set(clave, lista)
      return false
    }
    lista.push(ahora)
    this.golpes.set(clave, lista)
    if (this.golpes.size > 10_000) this.limpiar(ahora)
    return true
  }
  private limpiar(ahora: number) {
    for (const [k, v] of this.golpes) if (!v.some((t) => t > ahora - this.ventanaMs)) this.golpes.delete(k)
  }
}
