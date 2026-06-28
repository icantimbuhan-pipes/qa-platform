FROM node:22-alpine AS base
RUN corepack enable

# ── Builder ──────────────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
# Build shared packages first so their dist/ is available to the API
RUN pnpm --filter @qa/types run build
RUN pnpm --filter @qa/utils run build
RUN pnpm --filter @qa/database run build
RUN pnpm --filter @qa/api run build

# ── Production runner ────────────────────────────────────────────────────────
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

# Use pnpm deploy to create a self-contained bundle with only prod dependencies
COPY --from=builder /app .
RUN pnpm --filter @qa/api --prod deploy /prod

FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=runner /prod .
EXPOSE 3001
CMD ["node", "dist/main.js"]
