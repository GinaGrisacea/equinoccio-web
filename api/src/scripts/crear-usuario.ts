// Uso: DATABASE_URL=... node src/scripts/crear-usuario.ts "Nombre" correo@x.com duena|equipo
import { conectar } from '../db/cliente.ts'
import { usuarios } from '../db/schema.ts'
import { CONTRASENA_MIN, hashContrasena } from '../servicios/auth.ts'
import { createInterface } from 'node:readline/promises'

const [nombre, correo, rol = 'equipo'] = process.argv.slice(2)
if (!nombre || !correo || (rol !== 'duena' && rol !== 'equipo')) {
  console.error('Uso: node src/scripts/crear-usuario.ts "Nombre" correo@x.com duena|equipo')
  process.exit(1)
}
const rl = createInterface({ input: process.stdin, output: process.stdout })
const contrasena = await rl.question(`Contraseña (mínimo ${CONTRASENA_MIN} caracteres): `)
rl.close()
if (contrasena.length < CONTRASENA_MIN) {
  console.error('Contraseña demasiado corta.')
  process.exit(1)
}
const { db, cerrar } = await conectar(process.env.DATABASE_URL!)
await db.insert(usuarios).values({ nombre, correo: correo.toLowerCase(), rol, hashContrasena: await hashContrasena(contrasena) })
console.info(`Cuenta creada: ${correo} (${rol})`)
await cerrar()
