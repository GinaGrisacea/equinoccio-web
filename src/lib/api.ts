/** Cliente mínimo para la API (/api). Lanza ApiError con el mensaje en español que devuelve el servidor. */
export class ApiError extends Error {
  status: number
  campos?: Record<string, string>
  constructor(status: number, message: string, campos?: Record<string, string>) {
    super(message)
    this.status = status
    this.campos = campos
  }
}

export async function api<T>(ruta: string, init: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${ruta}`, {
      method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
      headers: init.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      credentials: 'same-origin',
      signal: init.signal,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError(0, 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.')
  }
  if (res.status === 204) return undefined as T
  const datos = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(res.status, datos.error ?? 'Algo falló en el servidor. Inténtalo de nuevo en unos minutos.', datos.campos)
  }
  return datos as T
}
