import { ROL_LABEL, type Rol } from '@equinoccio/shared'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { claseInput } from '../components/ui/campo-utils'
import { useApi, useSesion } from './sesion'
import { fechaHora } from './formato'
import { Aviso, Boton, Cargando } from './ui'

type U = { id: number; nombre: string; correo: string; rol: Rol; activo: boolean; ultimoAcceso: string | null }

export function Usuarios() {
  const api = useApi()
  const { usuario: yo } = useSesion()
  const [lista, setLista] = useState<U[] | null>(null)
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)
  const [nuevo, setNuevo] = useState({ nombre: '', correo: '', rol: 'equipo' as Rol, contrasena: '' })

  const cargar = useCallback(() => {
    api<{ usuarios: U[] }>('/admin/usuarios').then((r) => setLista(r.usuarios)).catch((e: Error) => setAviso({ tipo: 'error', texto: e.message }))
  }, [api])
  useEffect(cargar, [cargar])

  const crear = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api('/admin/usuarios', { body: nuevo })
      setAviso({ tipo: 'ok', texto: `Cuenta creada para ${nuevo.correo}. Comparte la contraseña en persona o por un medio seguro.` })
      setNuevo({ nombre: '', correo: '', rol: 'equipo', contrasena: '' })
      cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: (err as Error).message })
    }
  }

  const cambiar = async (u: U, cambios: Partial<Pick<U, 'activo' | 'rol'>>) => {
    try {
      await api(`/admin/usuarios/${u.id}`, { method: 'PATCH', body: cambios })
      setAviso(null)
      cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: (err as Error).message })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="m-0 font-display text-3xl font-black uppercase">Usuarios</h1>
      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}
      {!lista ? (
        <Cargando />
      ) : (
        <div className="overflow-x-auto border border-line bg-white shadow-card">
          <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
            <thead className="bg-zinc-50 font-display text-[11px] tracking-[0.12em] text-muted uppercase">
              <tr>{['Nombre', 'Rol', 'Último acceso', 'Estado', ''].map((h) => <th key={h} scope="col" className="px-4 py-3 font-extrabold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {lista.map((u) => (
                <tr key={u.id} className="border-t border-line">
                  <td className="px-4 py-3"><div className="font-semibold">{u.nombre}</div><div className="text-sm text-muted">{u.correo}</div></td>
                  <td className="px-4 py-3">
                    {u.id === yo?.id ? ROL_LABEL[u.rol] : (
                      <select aria-label={`Rol de ${u.nombre}`} value={u.rol} onChange={(e) => cambiar(u, { rol: e.target.value as Rol })} className={`${claseInput()} h-10 w-auto!`}>
                        <option value="duena">Dueña</option>
                        <option value="equipo">Equipo</option>
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted">{u.ultimoAcceso ? fechaHora(u.ultimoAcceso) : 'Nunca'}</td>
                  <td className="px-4 py-3">{u.activo ? 'Activa' : <span className="text-muted">Desactivada</span>}</td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== yo?.id && (
                      <Boton type="button" variante={u.activo ? 'peligro' : 'borde'} onClick={() => cambiar(u, { activo: !u.activo })}>
                        {u.activo ? 'Desactivar' : 'Reactivar'}
                      </Boton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <form onSubmit={crear} className="flex max-w-2xl flex-col gap-4 border border-line bg-white p-6 shadow-card">
        <h2 className="m-0 font-display text-lg font-black uppercase">Nueva cuenta</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 font-semibold">Nombre<input required value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} className={claseInput()} /></label>
          <label className="flex flex-col gap-1.5 font-semibold">Correo<input type="email" required value={nuevo.correo} onChange={(e) => setNuevo({ ...nuevo, correo: e.target.value })} className={claseInput()} /></label>
          <label className="flex flex-col gap-1.5 font-semibold">
            Rol
            <select value={nuevo.rol} onChange={(e) => setNuevo({ ...nuevo, rol: e.target.value as Rol })} className={claseInput()}>
              <option value="equipo">Equipo: ve, comenta y pide información</option>
              <option value="duena">Dueña: además aprueba y rechaza</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 font-semibold">
            Contraseña inicial
            <input type="text" required minLength={10} autoComplete="new-password" value={nuevo.contrasena} onChange={(e) => setNuevo({ ...nuevo, contrasena: e.target.value })} className={claseInput()} />
            <span className="text-[13px] font-normal text-muted">Mínimo 10 caracteres. La persona puede cambiarla en “Mi cuenta”.</span>
          </label>
        </div>
        <Boton type="submit" className="self-start">Crear cuenta</Boton>
      </form>
    </div>
  )
}
