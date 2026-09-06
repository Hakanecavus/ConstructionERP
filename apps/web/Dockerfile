# Multi-stage Production Dockerfile for Next.js Web App (GCP Cloud Run / GKE ready)

FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY apps/web/package*.json ./apps/web/

RUN npm ci --workspace=apps/web

COPY apps/web ./apps/web

RUN npm run build --prefix apps/web

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

USER node

COPY --chown=node:node --from=builder /app/apps/web/.next ./apps/web/.next
COPY --chown=node:node --from=builder /app/apps/web/node_modules ./apps/web/node_modules
COPY --chown=node:node --from=builder /app/apps/web/package.json ./apps/web/package.json
COPY --chown=node:node --from=builder /app/apps/web/public ./apps/web/public

EXPOSE 3000

CMD ["npm", "start", "--prefix", "apps/web"]
