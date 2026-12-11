import { AdminLayout } from './AdminLayout'
import { ProveedorSesion } from './ProveedorSesion'

/** Raíz del panel: sesión + diseño. Se carga aparte, solo al entrar a /admin. */
export function AdminRaiz() {
  return (
    <ProveedorSesion>
      <AdminLayout />
    </ProveedorSesion>
  )
}
