# API de solicitudes. Node 22 ejecuta TypeScript directamente (sin compilar).
# Construir desde la raíz del repositorio: docker build -f api/Dockerfile .
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY api/package.json api/
RUN npm ci --omit=dev -w @equinoccio/api -w @equinoccio/shared --include-workspace-root=false
COPY shared shared
COPY api/src api/src
COPY api/drizzle api/drizzle
USER node
WORKDIR /app/api
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3000/api/salud || exit 1
CMD ["node", "src/index.ts"]
