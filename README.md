# Equinoccio Artes · sitio web

Sitio de Equinoccio Artes, sala de artes vivas, cultura y capacitación en Cuenca, Ecuador.
Estilo visual: diseño de Stitch aprobado (Montserrat + Inter, botones rectangulares, sombras marcadas).

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS 4 (tokens en `src/index.css`)
- React Router
- Vitest + Testing Library

## Comandos

```bash
npm install
npm run dev        # servidor local en http://localhost:5173
npm test           # pruebas
npm run typecheck  # TypeScript
npm run lint       # oxlint
npm run build      # compila a dist/
```

## Estructura

```
src/
  app/          rutas
  components/   layout (barra superior, cabecera, pie) y UI (botones, títulos, marcadores de foto)
  data/         datos reales de la empresa y actividades del carrusel
  features/     secciones por módulo (home: carrusel, cartelera, nosotros, etc.)
  pages/        páginas (Inicio, Alquiler, 404)
```

Los textos están en Lorem Ipsum y las fotos usan una imagen de muestra con su etiqueta
(`PhotoSlot`) hasta tener el material real.

## Despliegue (Dokploy)

El `Dockerfile` compila el sitio y lo sirve con Nginx en el puerto 80. En Dokploy:
crear una aplicación desde este repositorio, tipo de build **Dockerfile**, puerto **80**, y
asignar el dominio (HTTPS automático con Traefik). Cada push a `main` vuelve a desplegar.

## Módulos

1. Base visual, navegación y portada con carrusel de actividades ← este
2. Cartelera conectada a Luma
3. Secciones informativas finales (textos y fotos reales)
4. Formulario de alquiler + API + panel de solicitudes
