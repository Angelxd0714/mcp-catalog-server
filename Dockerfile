# Stage 1: Builder stage
FROM node:18-alpine AS builder
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
RUN npm ci

# Copiar código fuente y compilar TypeScript
COPY . .
RUN npm run build

# Stage 2: Production stage
FROM node:18-alpine AS production
WORKDIR /app

# Crear usuario no-root para seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -S mcp-user -u 1001

# Copiar solo lo necesario desde el stage builder
COPY --from=builder --chown=mcp-user:nodejs /app/dist ./dist
COPY --from=builder --chown=mcp-user:nodejs /app/node_modules ./node_modules
COPY --chown=mcp-user:nodejs package.json ./

USER mcp-user

EXPOSE 3500

CMD sh -c "node dist/server.js & sleep 10 && npx @modelcontextprotocol/inspector node dist/server.js && wait"
