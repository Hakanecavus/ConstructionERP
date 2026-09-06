# Multi-stage Production Dockerfile for NestJS Backend (GCP Cloud Run / GKE ready)

# Build Stage
FROM node:20-alpine AS builder
WORKDIR /app

# Copy root package.json and lockfile
COPY package*.json ./
COPY apps/backend/package*.json ./apps/backend/
COPY apps/backend/prisma ./apps/backend/prisma

# Install dependencies
RUN npm ci --workspace=apps/backend

# Copy backend source code
COPY apps/backend ./apps/backend

# Generate Prisma Client & build NestJS
RUN npm run prisma:generate --prefix apps/backend
RUN npm run build --prefix apps/backend

# Production Stage
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Run as non-root user for security
USER node

# Copy build artifacts and dependencies from builder
COPY --chown=node:node --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --chown=node:node --from=builder /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --chown=node:node --from=builder /app/apps/backend/package.json ./apps/backend/package.json
COPY --chown=node:node --from=builder /app/apps/backend/prisma ./apps/backend/prisma

EXPOSE 3001

CMD ["node", "apps/backend/dist/main"]
