import { useEffect, useState } from 'react'

/** Estado que se guarda en sessionStorage, para no perder lo escrito si falla el envío o se recarga. */
export function useBorrador<T>(clave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const guardado = sessionStorage.getItem(clave)
      return guardado ? { ...inicial, ...JSON.parse(guardado) } : inicial
    } catch {
      return inicial
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(clave, JSON.stringify(valor))
    } catch {
      /* almacenamiento lleno o bloqueado: seguimos sin borrador */
    }
  }, [clave, valor])
  const limpiar = () => {
    sessionStorage.removeItem(clave)
    setValor(inicial)
  }
  return [valor, setValor, limpiar] as const
}
