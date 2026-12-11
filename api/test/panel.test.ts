import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { solicitudes } from '../src/db/schema.ts'
import { purgar } from '../src/servicios/retencion.ts'
import { alquilerValido, montar } from './ayudas.ts'

let t: Awaited<ReturnType<typeof montar>>
let duena: string
let equipo: string
beforeEach(async () => {
  t = await montar()
  duena = await t.entrar('duena')
  equipo = await t.entrar('equipo')
  await t.pedir('/solicitudes', { body: alquilerValido })
  t.correo.enviados = []
})
afterEach(() => t.cerrar())

const accion = (cookie: string, accion: string, mensaje?: string) =>
  t.pedir('/admin/solicitudes/1/acciones', { cookie, body: { accion, mensaje } })

describe('sesión', () => {
  it('sin sesión no se ve nada del panel', async () => {
    expect((await t.pedir('/admin/solicitudes')).status).toBe(401)
  })

  it('contraseña incorrecta da el mismo mensaje que correo inexistente', async () => {
    const a = await t.pedir('/sesion', { body: { correo: 'duena@equinoccio.test', contrasena: 'mala-clave-123' } })
    const b = await t.pedir('/sesion', { body: { correo: 'nadie@x.com', contrasena: 'mala-clave-123' } })
    expect(a.status).toBe(401)
    expect(await a.json()).toEqual(await b.json())
  })

  it('la cookie es httpOnly, SameSite=Strict y limitada a /api', async () => {
    const r = await t.pedir('/sesion', { body: { correo: 'duena@equinoccio.test', contrasena: 'contrasena-segura-1' }, ip: 'x' })
    const c = r.headers.get('set-cookie')!
    expect(c).toMatch(/HttpOnly/i)
    expect(c).toMatch(/SameSite=Strict/i)
    expect(c).toMatch(/Path=\/api/)
  })

  it('cerrar sesión invalida la cookie', async () => {
    await t.pedir('/sesion', { method: 'DELETE', cookie: duena })
    expect((await t.pedir('/admin/solicitudes', { cookie: duena })).status).toBe(401)
  })

  it('bloquea tras 8 intentos fallidos', async () => {
    for (let i = 0; i < 8; i++) await t.pedir('/sesion', { body: { correo: 'duena@equinoccio.test', contrasena: 'x' }, ip: 'atacante' })
    const r = await t.pedir('/sesion', { body: { correo: 'duena@equinoccio.test', contrasena: 'contrasena-segura-1' }, ip: 'atacante' })
    expect(r.status).toBe(429)
  })
})

describe('lista y detalle', () => {
  it('lista con conteos por estado y búsqueda', async () => {
    const r = await (await t.pedir('/admin/solicitudes?q=ronda', { cookie: equipo })).json()
    expect(r.total).toBe(1)
    expect(r.solicitudes[0].codigo).toBe('EQ-2026-0001')
    expect(r.conteos).toEqual({ nueva: 1 })
    const vacia = await (await t.pedir('/admin/solicitudes?q=zzz', { cookie: equipo })).json()
    expect(vacia.total).toBe(0)
  })

  it('el detalle trae historial y las acciones que ese rol puede hacer', async () => {
    const e = await (await t.pedir('/admin/solicitudes/1', { cookie: equipo })).json()
    expect(e.historial.map((h: { accion: string }) => h.accion)).toEqual(['creada'])
    expect(e.acciones).toEqual(['revisar', 'pedir_info', 'nota'])
    const d = await (await t.pedir('/admin/solicitudes/1', { cookie: duena })).json()
    expect(d.acciones).toEqual(['revisar', 'pedir_info', 'aprobar', 'rechazar', 'nota'])
  })
})

describe('ciclo de vida', () => {
  it('el equipo pide información: cambia el estado y envía el correo', async () => {
    const r = await accion(equipo, 'pedir_info', '¿Necesitan sonido?')
    expect(await r.json()).toEqual({ estado: 'esperando_respuesta', correoEnviado: true })
    expect(t.correo.enviados[0]).toMatchObject({ para: 'ronda@ejemplo.com', responderA: 'equinoccioartesvivas@gmail.com' })
    expect(t.correo.enviados[0].texto).toContain('¿Necesitan sonido?')
  })

  it('el equipo no puede aprobar ni rechazar', async () => {
    expect((await accion(equipo, 'aprobar', 'ok')).status).toBe(403)
    expect((await accion(equipo, 'rechazar', 'no')).status).toBe(403)
  })

  it('la dueña aprueba, se marca cerrada y luego puede archivar', async () => {
    await accion(duena, 'revisar')
    const r = await accion(duena, 'aprobar', 'Te esperamos el 20 a las 17:30 para el montaje.')
    expect((await r.json()).estado).toBe('aprobada')
    const [s] = await t.db.select().from(solicitudes)
    expect(s.cerradaEn).not.toBeNull()
    expect((await (await accion(duena, 'archivar')).json()).estado).toBe('archivada')
  })

  it('no deja hacer una acción que ya no corresponde al estado', async () => {
    await accion(duena, 'rechazar', 'No tenemos esa fecha.')
    expect((await accion(duena, 'aprobar', 'Aprobado.')).status).toBe(409)
  })

  it('pedir información, aprobar y rechazar exigen mensaje', async () => {
    expect((await accion(duena, 'aprobar')).status).toBe(422)
    expect((await accion(equipo, 'pedir_info', '')).status).toBe(422)
  })

  it('las notas internas no envían correo ni cambian el estado', async () => {
    const r = await accion(equipo, 'nota', 'Llamé por teléfono, confirman.')
    expect(await r.json()).toEqual({ estado: 'nueva', correoEnviado: null })
    expect(t.correo.enviados).toHaveLength(0)
    const d = await (await t.pedir('/admin/solicitudes/1', { cookie: duena })).json()
    expect(d.historial.at(-1)).toMatchObject({ accion: 'nota', esInterna: true, usuario: 'Equipo' })
  })

  it('si el correo falla, el estado cambia igual y se informa', async () => {
    t.correo.fallar = true
    expect(await (await accion(duena, 'aprobar', 'Aprobado.')).json()).toEqual({ estado: 'aprobada', correoEnviado: false })
  })
})

describe('usuarios', () => {
  it('solo la dueña gestiona cuentas', async () => {
    expect((await t.pedir('/admin/usuarios', { cookie: equipo })).status).toBe(403)
    const r = await t.pedir('/admin/usuarios', { cookie: duena, body: { nombre: 'Nuevo', correo: 'nuevo@x.com', rol: 'equipo', contrasena: 'una-clave-larga' } })
    expect(r.status).toBe(201)
  })

  it('desactivar una cuenta cierra sus sesiones', async () => {
    await t.pedir('/admin/usuarios/2', { method: 'PATCH', cookie: duena, body: { activo: false } })
    expect((await t.pedir('/admin/solicitudes', { cookie: equipo })).status).toBe(401)
  })

  it('la dueña no puede desactivarse a sí misma', async () => {
    expect((await t.pedir('/admin/usuarios/1', { method: 'PATCH', cookie: duena, body: { activo: false } })).status).toBe(422)
  })

  it('cambiar la contraseña pide la actual', async () => {
    const mal = await t.pedir('/admin/cuenta/contrasena', { cookie: equipo, body: { actual: 'x', nueva: 'otra-clave-larga' } })
    expect(mal.status).toBe(422)
    const bien = await t.pedir('/admin/cuenta/contrasena', { cookie: equipo, body: { actual: 'contrasena-segura-1', nueva: 'otra-clave-larga' } })
    expect(bien.status).toBe(204)
  })
})

describe('borrado a los 12 meses', () => {
  it('borra solo las cerradas hace más de 12 meses', async () => {
    await t.pedir('/solicitudes', { body: { ...alquilerValido, correo: 'b@x.com' }, ip: 'otra' })
    await accion(duena, 'rechazar', 'No.')
    const haceUnAnio = new Date('2025-12-01T00:00:00Z')
    const { eq } = await import('drizzle-orm')
    await t.db.update(solicitudes).set({ cerradaEn: haceUnAnio }).where(eq(solicitudes.id, 1))
    const borradas = await purgar(t.db, 12, new Date('2026-12-10T00:00:00Z'))
    expect(borradas).toEqual(['EQ-2026-0001'])
    expect((await t.db.select().from(solicitudes)).map((s) => s.codigo)).toEqual(['EQ-2026-0002'])
  })
})
