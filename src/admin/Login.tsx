import { useState, type FormEvent } from 'react'
import logo from '../assets/equinoccio-mock.png'
import { claseInput } from '../components/ui/campo-utils'
import { useSesion } from './sesion'
import { Aviso, Boton } from './ui'

export function Login() {
  const { entrar } = useSesion()
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setEnviando(true)
    try {
      await entrar(correo, contrasena)
    } catch (err) {
      setError((err as Error).message)
      setEnviando(false)
    }
  }

  return (
    <main className="grid min-h-screen min-w-[320px] place-items-center bg-surface px-6 py-10">
      <form onSubmit={enviar} className="flex w-full max-w-sm flex-col gap-4 border border-line bg-white p-8 shadow-frame">
        <img src={logo} alt="Equinoccio Artes" className="h-14 w-auto self-start" />
        <h1 className="m-0 font-display text-2xl font-black uppercase">Panel de solicitudes</h1>
        {error && <Aviso>{error}</Aviso>}
        <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
          Correo
          <input type="email" autoComplete="username" required value={correo} onChange={(e) => setCorreo(e.target.value)} className={claseInput()} />
        </label>
        <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
          Contraseña
          <input type="password" autoComplete="current-password" required value={contrasena} onChange={(e) => setContrasena(e.target.value)} className={claseInput()} />
        </label>
        <Boton type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</Boton>
        <p className="m-0 text-[13px] text-muted">¿Olvidaste tu contraseña? Pídele a la dueña que te cree una cuenta nueva.</p>
      </form>
    </main>
  )
}
