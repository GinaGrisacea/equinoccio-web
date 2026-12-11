import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FormularioSolicitud } from '../FormularioSolicitud'

const fetchMock = vi.fn()
beforeEach(() => {
  sessionStorage.clear()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

const responder = (status: number, body: unknown) =>
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }))

function manana() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function llenarAlquiler(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/Nombre completo/), 'Compañía La Ronda')
  await user.type(screen.getByLabelText(/^Correo/), 'ronda@ejemplo.com')
  await user.type(screen.getByLabelText(/Teléfono/), '098 451 4064')
  await user.type(screen.getByLabelText(/^Fecha/), manana())
  await user.type(screen.getByLabelText(/Hora de inicio/), '18:00')
  await user.type(screen.getByLabelText(/Hora de fin/), '21:00')
  await user.click(screen.getByLabelText('Única vez'))
  await user.selectOptions(screen.getByLabelText(/Tipo de actividad/), 'ensayo')
  await user.type(screen.getByLabelText(/asistentes/), '25')
  await user.type(screen.getByLabelText(/Descripción breve/), 'Ensayo general de nuestra obra de fin de año.')
  await user.click(screen.getByLabelText(/Acepto el aviso de privacidad/))
}

describe('FormularioSolicitud', () => {
  it('muestra todos los errores al enviar vacío y no llama al servidor', async () => {
    const user = userEvent.setup()
    render(<FormularioSolicitud />)
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(screen.getByText('Revisa los campos marcados.')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu nombre o el de tu organización.')).toBeInTheDocument()
    expect(screen.getByText('Elige una frecuencia.')).toBeInTheDocument()
    expect(screen.getByText('Necesitamos tu consentimiento para guardar los datos.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Nombre completo/)).toHaveAttribute('aria-invalid', 'true')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('valida el aforo y que la hora de fin sea posterior', async () => {
    const user = userEvent.setup()
    render(<FormularioSolicitud aforo={30} />)
    await user.type(screen.getByLabelText(/Hora de inicio/), '18:00')
    await user.type(screen.getByLabelText(/Hora de fin/), '17:00')
    await user.type(screen.getByLabelText(/asistentes/), '31')
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(screen.getByText('Debe ser posterior a la hora de inicio.')).toBeInTheDocument()
    expect(screen.getByText('Supera el aforo máximo de 30 personas.')).toBeInTheDocument()
  })

  it('envía un alquiler válido y muestra el número de solicitud', async () => {
    const user = userEvent.setup()
    responder(201, { codigo: 'EQ-2026-0007' })
    render(<FormularioSolicitud />)
    await llenarAlquiler(user)
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(await screen.findByText('EQ-2026-0007')).toBeInTheDocument()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/solicitudes')
    expect(JSON.parse(init.body)).toMatchObject({ tipo: 'alquiler', frecuencia: 'unica', actividad: 'ensayo', asistentes: '25' })
    // tras enviar, el borrador queda vacío
    expect(JSON.parse(sessionStorage.getItem('equinoccio:solicitud')!).nombre).toBe('')
  })

  it('si el servidor falla, conserva lo escrito y lo explica', async () => {
    const user = userEvent.setup()
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    render(<FormularioSolicitud />)
    await llenarAlquiler(user)
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(await screen.findByText('No pudimos enviar tu solicitud.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Nombre completo/)).toHaveValue('Compañía La Ronda')
  })

  it('muestra los errores por campo que devuelve el servidor', async () => {
    const user = userEvent.setup()
    responder(422, { error: 'Revisa los campos marcados.', campos: { fecha: 'La fecha no puede ser pasada.' } })
    render(<FormularioSolicitud />)
    await llenarAlquiler(user)
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(await screen.findByText('La fecha no puede ser pasada.')).toBeInTheDocument()
  })

  it('"Otra consulta" pide solo contacto y mensaje', async () => {
    const user = userEvent.setup()
    responder(201, { codigo: 'EQ-2026-0008' })
    render(<FormularioSolicitud />)
    await user.click(screen.getByLabelText('Otra consulta'))
    expect(screen.queryByLabelText(/Hora de inicio/)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText(/Nombre completo/), 'Luis')
    await user.type(screen.getByLabelText(/^Correo/), 'luis@ejemplo.com')
    await user.type(screen.getByLabelText(/Teléfono/), '0991234567')
    await user.type(screen.getByLabelText(/^Mensaje/), '¿Tienen proyector y sonido?')
    await user.click(screen.getByLabelText(/Acepto el aviso de privacidad/))
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ tipo: 'consulta', mensaje: '¿Tienen proyector y sonido?' })
  })

  it('guarda el borrador para no perder lo escrito al recargar', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<FormularioSolicitud />)
    await user.type(screen.getByLabelText(/Nombre completo/), 'Ana')
    unmount()
    render(<FormularioSolicitud />)
    expect(screen.getByLabelText(/Nombre completo/)).toHaveValue('Ana')
  })
})
