# Pipes QA Platform

The Pipes Operations Center is an internal quality assurance and operations platform for Pipes.ai. It provides structured test case management, test run tracking, SMS provider validation, and automated QA workflows across the engineering organisation.

## Apps

| App | Description | Port |
|---|---|---|
| `apps/api` | NestJS REST API, URI-versioned (`/v1/`) | 3001 |
| `apps/web` | Next.js 15 App Router frontend | 3000 |
| `apps/worker` | NestJS BullMQ background job processor | — |

## Packages

| Package | Description |
|---|---|
| `@qa/types` | Shared TypeScript types and Zod schemas (models + API contracts) |
| `@qa/ui` | Shared React component library (stub — components live in `apps/web` while single frontend) |
| `@qa/utils` | Shared utility functions |

## Prerequisites

- Node.js `>=22.0.0`
- pnpm `>=9.0.0` (installed via `corepack enable`)
- Docker and Docker Compose

## Local Setup

**1. Install dependencies**

```bash
pnpm install
```

**2. Configure environment**

```bash
cp .env.example .env
# Edit .env — see Environment Variables below
```

**3. Start infrastructure**

```bash
docker compose up postgres redis -d
```

**4. Run database migrations and seed**

```bash
pnpm db:migrate
pnpm db:seed
```

Seed creates:
- Organisation: `Pipes.ai` (slug: `pipes-ai`)
- Roles: `Admin`, `QALead`, `User` with seeded permissions
- Admin user: `admin@pipes.ai` / `Admin1234!`

**5. Start dev servers**

```bash
pnpm dev
```

This runs `apps/api` and `apps/web` in parallel.

- API: http://localhost:3001
- Web: http://localhost:3000
- Swagger: http://localhost:3001/api/docs

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://qa_user:qa_password@localhost:5432/qa_platform` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for signing JWT tokens | `change-me-in-production` |
| `JWT_EXPIRES_IN` | JWT expiry duration | `7d` |
| `PORT` | API server port | `3001` |
| `NODE_ENV` | Runtime environment | `development` |
| `API_URL` | API base URL used by Next.js server-side | `http://localhost:3001` |
| `NEXT_PUBLIC_API_URL` | API base URL exposed to browser | `http://localhost:3001` |
| `POSTGRES_USER` | Postgres user (docker-compose) | `qa_user` |
| `POSTGRES_PASSWORD` | Postgres password (docker-compose) | `qa_password` |
| `POSTGRES_DB` | Postgres database name (docker-compose) | `qa_platform` |

Generate a secure `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Available Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Start all apps in parallel (dev mode) |
| `pnpm build` | Build packages then apps |
| `pnpm lint` | Run ESLint across the workspace |
| `pnpm format` | Format all files with Prettier |
| `pnpm format:check` | Check formatting without writing |
| `pnpm typecheck` | Run TypeScript type checking across all packages |
| `pnpm test` | Run all unit tests (Vitest) |
| `pnpm test:watch` | Run Vitest in watch mode |
| `pnpm test:e2e` | Run Playwright E2E tests |
| `pnpm db:generate` | Regenerate Prisma client |
| `pnpm db:migrate` | Run pending migrations (dev) |
| `pnpm db:migrate:deploy` | Run migrations (production) |
| `pnpm db:seed` | Seed the database |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:reset` | Reset and re-migrate the database |

## Running with Docker

To run the full stack in containers:

```bash
docker compose up
```

This starts `postgres`, `redis`, `api`, `web`, and `worker`.

## Documentation

| Document | Description |
|---|---|
| [docs/architecture.md](docs/architecture.md) | System architecture, data flow, module boundaries |
| [docs/design-system.md](docs/design-system.md) | Design tokens, component catalog, usage rules |
| [docs/roadmap.md](docs/roadmap.md) | Feature roadmap and phase plan |
| [docs/coding-standards.md](docs/coding-standards.md) | NestJS patterns, testing requirements, conventions |
| [docs/modules.md](docs/modules.md) | Module registry — status, routes, tables |
| [.claude/CLAUDE.md](.claude/CLAUDE.md) | Engineering rules (authoritative) |

## Tech Stack

| Concern | Technology |
|---|---|
| Language | TypeScript (strict, no `any`) |
| API framework | NestJS 11 |
| Frontend framework | Next.js 15 (App Router) |
| Database | PostgreSQL 16 |
| ORM | Prisma 6 |
| Job queue | BullMQ + Redis 7 |
| Styling | TailwindCSS v4 |
| UI primitives | shadcn/ui |
| Validation | class-validator (API), Zod (shared types) |
| Testing | Vitest (unit), Playwright (E2E) |
| Package manager | pnpm 10 (workspaces) |
| Containerisation | Docker + Docker Compose |
| CI | GitHub Actions |
