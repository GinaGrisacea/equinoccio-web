import { createContext, useCallback, useContext } from 'react'
import { ApiError, api } from '../lib/api'

export type Usuario = { id: number; nombre: string; correo: string; rol: 'duena' | 'equipo' }

export type Ctx = {
  usuario: Usuario | null
  cargando: boolean
  entrar: (correo: string, contrasena: string) => Promise<void>
  salir: () => Promise<void>
  /** Llamar cuando una petición devuelve 401. */
  expirada: () => void
}

export const SesionCtx = createContext<Ctx | null>(null)

export function useSesion() {
  const c = useContext(SesionCtx)
  if (!c) throw new Error('useSesion fuera de ProveedorSesion')
  return c
}

/** Igual que api(), pero cierra la sesión local si el servidor dice 401. */
export function useApi() {
  const { expirada } = useSesion()
  return useCallback(
    async <T,>(ruta: string, init?: Parameters<typeof api>[1]) => {
      try {
        return await api<T>(ruta, init)
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) expirada()
        throw e
      }
    },
    [expirada],
  )
}
