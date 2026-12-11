export type Mensaje = {
  para: string
  asunto: string
  texto: string
  responderA?: string
}

export interface Correo {
  enviar(m: Mensaje): Promise<void>
}

/** Desarrollo y mientras no haya dominio: escribe el correo en el registro del servidor. */
export class CorreoRegistro implements Correo {
  async enviar(m: Mensaje) {
    console.info(`[correo] para=${m.para} asunto="${m.asunto}"\n${m.texto}\n`)
  }
}

/** Envío real con Resend (https://resend.com). Requiere dominio verificado. */
export class CorreoResend implements Correo {
  private apiKey: string
  private remitente: string
  constructor(apiKey: string, remitente: string) {
    this.apiKey = apiKey
    this.remitente = remitente
  }
  async enviar(m: Mensaje) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: this.remitente,
        to: [m.para],
        subject: m.asunto,
        text: m.texto,
        reply_to: m.responderA,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) throw new Error(`Resend respondió ${res.status}: ${(await res.text()).slice(0, 300)}`)
  }
}

/** Para pruebas: guarda los correos en memoria. */
export class CorreoMemoria implements Correo {
  enviados: Mensaje[] = []
  fallar = false
  async enviar(m: Mensaje) {
    if (this.fallar) throw new Error('fallo simulado')
    this.enviados.push(m)
  }
}

export function crearCorreo(env: NodeJS.ProcessEnv = process.env): Correo {
  if (env.CORREO_PROVEEDOR === 'resend') {
    if (!env.RESEND_API_KEY || !env.CORREO_REMITENTE) {
      throw new Error('Faltan RESEND_API_KEY o CORREO_REMITENTE para enviar correos con Resend.')
    }
    return new CorreoResend(env.RESEND_API_KEY, env.CORREO_REMITENTE)
  }
  return new CorreoRegistro()
}

/** Reemplaza {variables} en una plantilla. */
export function rellenar(plantilla: string, vars: Record<string, string>) {
  return plantilla.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m)
}
