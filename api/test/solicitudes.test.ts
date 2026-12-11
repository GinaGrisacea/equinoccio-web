import { eq } from 'drizzle-orm'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { actividad, solicitudes } from '../src/db/schema.ts'
import { alquilerValido, montar } from './ayudas.ts'

let t: Awaited<ReturnType<typeof montar>>
beforeEach(async () => {
  t = await montar()
})
afterEach(() => t.cerrar())

describe('POST /api/solicitudes', () => {
  it('guarda un alquiler válido, da un código y envía acuse y aviso', async () => {
    const r = await t.pedir('/solicitudes', { body: alquilerValido })
    expect(r.status).toBe(201)
    expect(await r.json()).toEqual({ codigo: 'EQ-2026-0001' })

    const [s] = await t.db.select().from(solicitudes)
    expect(s).toMatchObject({ estado: 'nueva', tipo: 'alquiler', fecha: '2026-12-20', nombre: 'Compañía La Ronda' })
    expect(s.detalles).toMatchObject({ horaInicio: '18:00', horaFin: '21:00', incluyeMontaje: true, asistentes: 25 })

    expect(t.correo.enviados.map((m) => m.para)).toEqual(['ronda@ejemplo.com', 'equinoccioartesvivas@gmail.com'])
    const [acuse, aviso] = t.correo.enviados
    expect(acuse.asunto).toContain('EQ-2026-0001')
    expect(acuse.responderA).toBe('equinoccioartesvivas@gmail.com')
    expect(acuse.texto).toContain('Horario: 18:00 a 21:00 (incluye montaje y desmontaje)')
    expect(aviso.responderA).toBe('ronda@ejemplo.com')
    expect(aviso.texto).toContain('https://equinoccio.test/admin/solicitudes/1')
  })

  it('numera los códigos de forma consecutiva', async () => {
    await t.pedir('/solicitudes', { body: alquilerValido })
    const r = await t.pedir('/solicitudes', { body: { ...alquilerValido, correo: 'otra@ejemplo.com' }, ip: '10.0.0.2' })
    expect((await r.json()).codigo).toBe('EQ-2026-0002')
  })

  it('acepta "otra consulta" con solo datos de contacto y mensaje', async () => {
    const r = await t.pedir('/solicitudes', {
      body: { tipo: 'consulta', nombre: 'Luis', correo: 'luis@ejemplo.com', telefono: '0991234567', mensaje: '¿Tienen proyector y sonido?', consentimiento: true },
    })
    expect(r.status).toBe(201)
    const [s] = await t.db.select().from(solicitudes)
    expect(s).toMatchObject({ tipo: 'consulta', fecha: null, descripcion: '¿Tienen proyector y sonido?' })
  })

  it('devuelve los errores por campo y no guarda nada', async () => {
    const r = await t.pedir('/solicitudes', {
      body: { ...alquilerValido, fecha: '2026-12-01', horaFin: '17:00', asistentes: 500, consentimiento: false },
    })
    expect(r.status).toBe(422)
    const { campos } = await r.json()
    expect(campos).toMatchObject({
      fecha: 'La fecha no puede ser pasada.',
      horaFin: 'Debe ser posterior a la hora de inicio.',
      asistentes: 'Supera el aforo máximo de 120 personas.',
      consentimiento: expect.any(String),
    })
    expect(await t.db.select().from(solicitudes)).toHaveLength(0)
  })

  it('usa la fecha de Cuenca: a las 22:00 del 10 dic. en Ecuador (03:00 UTC del 11) el 10 sigue siendo hoy', async () => {
    const t2 = await montar({ ahora: new Date('2026-12-11T03:00:00Z') })
    const r = await t2.pedir('/solicitudes', { body: { ...alquilerValido, fecha: '2026-12-10' } })
    expect(r.status).toBe(201)
    await t2.cerrar()
  })

  it('ignora en silencio a los bots que llenan el campo oculto', async () => {
    const r = await t.pedir('/solicitudes', { body: { ...alquilerValido, sitioWeb: 'http://spam' } })
    expect(r.status).toBe(201)
    expect(await t.db.select().from(solicitudes)).toHaveLength(0)
    expect(t.correo.enviados).toHaveLength(0)
  })

  it('limita a 5 envíos cada 10 minutos por IP', async () => {
    for (let i = 0; i < 5; i++) expect((await t.pedir('/solicitudes', { body: alquilerValido, ip: '9.9.9.9' })).status).toBe(201)
    expect((await t.pedir('/solicitudes', { body: alquilerValido, ip: '9.9.9.9' })).status).toBe(429)
  })

  it('si el correo falla, la solicitud se guarda igual y queda anotado', async () => {
    t.correo.fallar = true
    const r = await t.pedir('/solicitudes', { body: alquilerValido })
    expect(r.status).toBe(201)
    const [s] = await t.db.select().from(solicitudes)
    const acts = await t.db.select().from(actividad).where(eq(actividad.solicitudId, s.id))
    expect(acts.map((a) => a.accion)).toEqual(['creada', 'correo_fallido', 'correo_fallido'])
  })

  it('rechaza cuerpos que no son JSON', async () => {
    const r = await t.app.request('/api/solicitudes', { method: 'POST', body: 'hola', headers: { 'content-type': 'application/json' } })
    expect(r.status).toBe(400)
  })
})
