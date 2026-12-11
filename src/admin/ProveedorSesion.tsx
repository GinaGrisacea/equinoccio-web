import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { api } from '../lib/api'
import { SesionCtx, type Usuario } from './sesion'

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api<{ usuario: Usuario }>('/sesion')
      .then((r) => setUsuario(r.usuario))
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false))
  }, [])

  const entrar = useCallback(async (correo: string, contrasena: string) => {
    const r = await api<{ usuario: Usuario }>('/sesion', { body: { correo, contrasena } })
    setUsuario(r.usuario)
  }, [])
  const salir = useCallback(async () => {
    await api('/sesion', { method: 'DELETE' }).catch(() => {})
    setUsuario(null)
  }, [])
  const expirada = useCallback(() => setUsuario(null), [])

  return <SesionCtx.Provider value={{ usuario, cargando, entrar, salir, expirada }}>{children}</SesionCtx.Provider>
}

