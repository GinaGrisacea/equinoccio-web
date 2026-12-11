import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>
const N = 16384
const R = 8
const P = 1
const LEN = 64

/** Hash de contraseña con scrypt (incluido en Node). Formato: scrypt$N$r$p$sal$hash */
export async function hashContrasena(pw: string) {
  const sal = randomBytes(16)
  const h = await scryptAsync(pw, sal, LEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 })
  return `scrypt$${N}$${R}$${P}$${sal.toString('base64url')}$${h.toString('base64url')}`
}

export async function verificarContrasena(pw: string, guardado: string) {
  const [alg, n, r, p, sal, hash] = guardado.split('$')
  if (alg !== 'scrypt' || !sal || !hash) return false
  const esperado = Buffer.from(hash, 'base64url')
  const h = await scryptAsync(pw, Buffer.from(sal, 'base64url'), esperado.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 64 * 1024 * 1024,
  })
  return timingSafeEqual(h, esperado)
}

/** Hash ficticio para igualar tiempos cuando el correo no existe. */
export const HASH_FICTICIO = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$' + 'A'.repeat(86)

export const nuevoToken = () => randomBytes(32).toString('base64url')
export const hashToken = (t: string) => createHash('sha256').update(t).digest('hex')

export const CONTRASENA_MIN = 10
