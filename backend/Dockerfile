# ─────────────────────────────────────────────
# Stage 1: Builder — install deps & compile TS
# ─────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Install native build tools (needed by some npm packages)
RUN apk add --no-cache python3 make g++

# Copy package manifests first (layer cache)
COPY package*.json ./

# Install ALL deps (including devDeps for build)
RUN npm ci

# Copy prisma schema & generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source and build
COPY . .
RUN npm run build

# ─────────────────────────────────────────────
# Stage 2: Production runner
# ─────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nestjs -u 1001

# Copy only production artifacts
COPY package*.json ./
RUN npm ci --omit=dev

# pg is needed by entrypoint.sh health check
RUN npm install pg --no-save

# Copy Prisma schema + generated client (needed at runtime)
COPY prisma ./prisma
RUN npx prisma generate

# Copy compiled dist from builder
COPY --from=builder /app/dist ./dist

# Copy entrypoint script
COPY entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh

RUN chown -R nestjs:nodejs /app
USER nestjs

EXPOSE 4000

# dumb-init handles PID 1 signal forwarding
ENTRYPOINT ["dumb-init", "--", "/app/entrypoint.sh"]
