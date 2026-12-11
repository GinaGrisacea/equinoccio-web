import { useState, type FormEvent } from 'react'
import { claseInput } from '../components/ui/campo-utils'
import { useApi, useSesion } from './sesion'
import { Aviso, Boton } from './ui'

export function Cuenta() {
  const api = useApi()
  const { usuario } = useSesion()
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api('/admin/cuenta/contrasena', { body: { actual, nueva } })
      setAviso({ tipo: 'ok', texto: 'Contraseña actualizada.' })
      setActual('')
      setNueva('')
    } catch (err) {
      setAviso({ tipo: 'error', texto: (err as Error).message })
    }
  }

  return (
    <div className="flex max-w-lg flex-col gap-6">
      <h1 className="m-0 font-display text-3xl font-black uppercase">Mi cuenta</h1>
      <p className="m-0">{usuario?.nombre} · {usuario?.correo}</p>
      <form onSubmit={enviar} className="flex flex-col gap-4 border border-line bg-white p-6 shadow-card">
        <h2 className="m-0 font-display text-lg font-black uppercase">Cambiar contraseña</h2>
        {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}
        <label className="flex flex-col gap-1.5 font-semibold">Contraseña actual<input type="password" autoComplete="current-password" required value={actual} onChange={(e) => setActual(e.target.value)} className={claseInput()} /></label>
        <label className="flex flex-col gap-1.5 font-semibold">
          Nueva contraseña
          <input type="password" autoComplete="new-password" required minLength={10} value={nueva} onChange={(e) => setNueva(e.target.value)} className={claseInput()} />
          <span className="text-[13px] font-normal text-muted">Mínimo 10 caracteres.</span>
        </label>
        <Boton type="submit" className="self-start">Guardar</Boton>
      </form>
    </div>
  )
}
