FROM node:22-alpine AS base
RUN corepack enable

# ── Builder ──────────────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @qa/types run build
RUN pnpm --filter @qa/utils run build
RUN pnpm --filter @qa/database run build
RUN pnpm --filter @qa/worker run build

# ── Production runner ────────────────────────────────────────────────────────
FROM base AS runner
WORKDIR /app
COPY --from=builder /app .
RUN pnpm --filter @qa/worker --prod deploy /prod

FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=runner /prod .
CMD ["node", "dist/main.js"]
