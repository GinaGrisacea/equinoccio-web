# Equinoccio Artes · sitio web

Sitio de Equinoccio Artes, sala de artes vivas, cultura y capacitación en Cuenca, Ecuador.
Estilo visual: diseño de Stitch aprobado (Montserrat + Inter, botones rectangulares, sombras marcadas).

## Stack

- **Sitio y panel:** React 19 + Vite + TypeScript, Tailwind CSS 4 (tokens en `src/index.css`), React Router
- **API (`api/`):** Node 22 + Hono, PostgreSQL con Drizzle ORM, correos con Resend
- **Compartido (`shared/`):** esquema Zod de la solicitud y reglas de estados, usado por el formulario y por la API
- **Pruebas:** Vitest + Testing Library (web) y Vitest + PGlite, un PostgreSQL en memoria (API)

## Comandos

```bash
npm install
npm run dev        # sitio en http://localhost:5173 (reenvía /api al puerto 3000)
npm run dev:api    # API; necesita DATABASE_URL de un PostgreSQL local
npm test           # pruebas de web y API
npm run typecheck  # TypeScript (web y API)
npm run lint       # oxlint
npm run build      # compila el sitio a dist/
```

Para la API en local:

```bash
DATABASE_URL=postgres://usuario:clave@localhost:5432/equinoccio \
INICIAL_DUENA_CORREO=tu@correo.com INICIAL_DUENA_CONTRASENA=una-clave-larga \
npm run dev:api
```

Las migraciones se aplican solas al arrancar. Si cambias `api/src/db/schema.ts`,
genera una nueva con `npm run db:generate -w @equinoccio/api`.

## Estructura

```
shared/src/     esquema de la solicitud (campos, mensajes de error) y estados
api/src/
  rutas/        públicas (POST /api/solicitudes), sesión, panel (/api/admin)
  servicios/    correo y plantillas, contraseñas, límites anti-spam, borrado a los 12 meses
  db/           esquema y conexión (migraciones en api/drizzle)
src/
  admin/        panel: acceso, lista, detalle con acciones, usuarios, mi cuenta
  app/          rutas
  components/   layout (barra superior, cabecera, pie) y UI (botones, títulos, marcadores de foto)
  data/         datos reales de la empresa y actividades del carrusel
  features/     secciones por módulo (home: carrusel, cartelera, nosotros, etc.)
  pages/        páginas (Inicio, Alquiler, 404)
```

Los textos están en Lorem Ipsum y las fotos usan una imagen de muestra con su etiqueta
(`PhotoSlot`) hasta tener el material real.

## Panel de solicitudes (`/admin`)

- **Roles:** la **dueña** aprueba, rechaza, archiva y gestiona cuentas. El **equipo** ve, deja notas internas y pide más información.
- **Estados:** Nueva → En revisión → Esperando respuesta (repetible) → Aprobada o Rechazada → Archivada.
- **Correos:** cada solicitud genera un acuse para la persona y un aviso a `CORREO_AVISOS`.
  - Pedir información, aprobar y rechazar envían un correo con el mensaje escrito en el panel.
  - Las respuestas vuelven al Gmail de Equinoccio (`reply-to`).
- **Privacidad:** las solicitudes cerradas se borran solas a los 12 meses.
- **Seguridad:**
  - Contraseñas con scrypt.
  - Cookie de sesión `httpOnly` y `SameSite=Strict`.
  - Límite de intentos de acceso y de envíos.
  - Campo trampa contra bots.

## Despliegue (Dokploy)

1. En Dokploy, crea un servicio **Compose** desde este repositorio (archivo `docker-compose.yml`).
2. En **Environment**, copia las variables de `.env.example` y complétalas. La contraseña de la base de datos debe ser larga y aleatoria.
3. En **Domains**, asigna el dominio al servicio `web`, puerto **80**. Traefik pone el HTTPS automáticamente.
4. Despliega. La primera vez se crea la cuenta de la dueña con `INICIAL_DUENA_*`. Después, borra `INICIAL_DUENA_CONTRASENA` de las variables.
5. Activa las copias de seguridad del volumen `datos` (PostgreSQL) en Dokploy.

Mientras no haya dominio, deja `CORREO_PROVEEDOR=registro`: los correos se escriben en el log de `api` y no se envían.
Con dominio, verifica el dominio en Resend (SPF y DKIM) y cambia a `CORREO_PROVEEDOR=resend`.

## Demo gratuita (Render + Neon)

Para presentar el proyecto sin pagar servidor. La web y la API van en **un solo servicio** de Render, y la API sirve también la web compilada (`WEB_DIR`). La base PostgreSQL está en **Neon**.

1. **Neon** ([neon.com](https://neon.com)): crea una cuenta y un proyecto `equinoccio`, en la región AWS US East (N. Virginia). En **Connect**, copia la *connection string*: empieza con `postgresql://` y termina con `?sslmode=require`.
2. **Render** ([render.com](https://render.com)): entra con GitHub, ve a **New → Blueprint** y elige este repositorio. Render lee `render.yaml`.
3. Completa las variables que pide:
   - `DATABASE_URL`: la cadena de Neon.
   - `INICIAL_DUENA_NOMBRE`, `INICIAL_DUENA_CORREO` e `INICIAL_DUENA_CONTRASENA`: la primera cuenta del panel.
4. Despliega. Las tablas se crean solas al arrancar. La dirección queda como `https://equinoccio-XXXX.onrender.com` (`/admin` para el panel).
5. Después del primer arranque, borra `INICIAL_DUENA_CONTRASENA` en Render.

Limitaciones del plan gratis:
- El servicio se duerme tras 15 minutos sin visitas y tarda cerca de un minuto en despertar. Abre la página un rato antes de presentar.
- Los correos no se envían (`CORREO_PROVEEDOR=registro`). Se ven en los *Logs* de Render.
- Úsala solo con datos de prueba.

## Módulos

1. Base visual, navegación y portada con carrusel de actividades ✓
2. Cartelera conectada a Luma (pendiente: enlace de Luma)
3. Secciones informativas finales (textos y fotos reales)
4. Formulario de alquiler + API + panel de solicitudes ✓
