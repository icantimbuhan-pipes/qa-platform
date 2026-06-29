# Architecture

## Overview

The Pipes QA Platform is a pnpm monorepo containing three deployable applications and two shared packages. The API and worker share a PostgreSQL database and communicate via a Redis-backed job queue. The web frontend talks exclusively to the API over HTTP.

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│  Browser                                                        │
│  (Next.js client components)                                    │
└──────────────────────┬──────────────────────────────────────────┘
                       │ HTTP (cookie: qa_token)
┌──────────────────────▼──────────────────────────────────────────┐
│  apps/web  (Next.js 15, port 3000)                              │
│  ├─ Server Components → apiFetch() → API                        │
│  ├─ Server Actions → fetch() → API                              │
│  └─ Middleware → route protection (JWT cookie check)            │
└──────────────────────┬──────────────────────────────────────────┘
                       │ HTTP/REST (Bearer token)
┌──────────────────────▼──────────────────────────────────────────┐
│  apps/api  (NestJS 11, port 3001)                               │
│  ├─ /v1/auth/login, /v1/auth/me                                 │
│  ├─ /v1/users, /v1/organizations, /v1/roles                     │
│  └─ Swagger UI at /api/docs                                     │
└────────────┬─────────────────────────┬──────────────────────────┘
             │ Prisma                  │ BullMQ (enqueue jobs)
┌────────────▼──────────┐   ┌──────────▼──────────────────────────┐
│  PostgreSQL 16         │   │  Redis 7                            │
│  (primary data store)  │   │  (job queue)                        │
└───────────────────────┘   └──────────┬──────────────────────────┘
                                        │ BullMQ (process jobs)
                            ┌───────────▼──────────────────────────┐
                            │  apps/worker  (NestJS context)        │
                            │  No HTTP server — queue workers only  │
                            └──────────────────────────────────────┘
```

## Apps

### apps/api

NestJS REST API. Serves all business logic and data access.

- **URI versioning**: all routes are prefixed `/v1/`
- **Global pipes**: `ValidationPipe` (whitelist, forbidNonWhitelisted, transform)
- **Global filters**: `AllExceptionsFilter` — standardises all error responses
- **Global interceptors**: `TransformInterceptor` — wraps all success responses in `{ data: T }`
- **Swagger**: available at `http://localhost:3001/api/docs`
- **CORS**: enabled globally
- **Port**: `3001` (configurable via `PORT` env var)

### apps/web

Next.js 15 App Router frontend.

- **Route groups**:
  - `(auth)` — unauthenticated pages (`/login`)
  - `(protected)` — authenticated pages (`/dashboard`, and all feature pages)
  - `unauthorized` — RBAC-denied landing page
- **Auth**: `qa_token` httpOnly cookie stores the JWT. The Next.js middleware validates its presence on every protected route.
- **Data fetching**:
  - Server components call `apiFetch()` in `src/lib/auth.ts` with the token from `cookies()`
  - Mutations use server actions in `src/actions/*.actions.ts`
- **Port**: `3000`

### apps/worker

NestJS `ApplicationContext` (no HTTP server). Processes background jobs from the Redis queue via BullMQ.

- Shares `DATABASE_URL` with `apps/api` for direct database access when needed
- Job definitions and processors are added as NestJS providers within `WorkerModule`

## Packages

### @qa/types

Single source of truth for all types shared between the API and frontend. Both apps import from `@qa/types` — never cross-import between `apps/`.

| File | Contents |
|---|---|
| `src/models.ts` | `User`, `Organization`, `Role` (Zod schemas + inferred types), `JwtPayload`, `AuthUser` |
| `src/api.ts` | `ApiResponse<T>`, `PaginatedResponse<T>`, `AuthResponse`, `LoginRequest`, `ErrorResponse`, `PaginationQuery` |
| `src/index.ts` | Re-exports everything |

### @qa/ui

Shared React component library. Currently a stub (`export {}`). Components live in `apps/web/src/components/` while there is only one frontend. When a second frontend is introduced, components will be migrated here.

### @qa/utils

Shared utility functions. Currently a stub.

## API Module Structure

Every NestJS feature module follows this exact layout:

```
src/
└── feature/
    ├── feature.module.ts        # DI wiring — imports, providers, exports
    ├── feature.controller.ts    # Route handlers only — no business logic
    ├── feature.service.ts       # All business logic — throws NestJS exceptions
    ├── feature.repository.ts    # All Prisma queries — scoped by organizationId
    └── dto/
        ├── create-feature.dto.ts
        ├── update-feature.dto.ts
        └── feature-response.dto.ts
```

## Authentication Flow

```
1. User submits login form
   └─ loginAction (server action) → POST /v1/auth/login

2. API validates credentials
   └─ AuthService.login()
      ├─ Finds user by email + org
      ├─ bcrypt.compare(password, passwordHash)
      ├─ Reads first UserRole for the user
      └─ Signs JWT with payload: { sub, email, orgId, role }

3. API returns { accessToken, user }
   └─ loginAction sets httpOnly cookie: qa_token (7 days, SameSite=lax)

4. Browser navigates to /dashboard
   └─ Next.js middleware checks qa_token cookie
      ├─ Missing → redirect to /login
      └─ Present → allow through

5. Server components read the cookie and call apiFetch()
   └─ GET /v1/auth/me validates the token and returns AuthUser

6. Protected API routes use JwtAuthGuard
   └─ JwtStrategy.validate() maps JwtPayload → AuthUser:
      ├─ payload.sub      → authUser.userId
      ├─ payload.email    → authUser.email
      ├─ payload.orgId    → authUser.organizationId
      └─ payload.role     → authUser.role
```

### JwtPayload ↔ AuthUser mapping

The JWT payload uses abbreviated field names (`sub`, `orgId`) to keep tokens compact. `JwtStrategy.validate()` explicitly maps these to the fuller `AuthUser` shape used throughout the application. This mapping is intentional.

| JWT payload field | AuthUser field |
|---|---|
| `sub` | `userId` |
| `email` | `email` |
| `orgId` | `organizationId` |
| `role` | `role` |

## RBAC

Three roles are defined in the `RoleType` enum and seeded into the database per organisation.

| Role | Description |
|---|---|
| `Admin` | Full access to all resources |
| `QALead` | Read/write access to QA resources; read access to users |
| `User` | Read-only access to QA resources |

**Guards** (applied to API routes):

- `JwtAuthGuard` — verifies the Bearer token and populates `request.user`
- `RolesGuard` — checks `request.user.role` against the `@Roles(...)` decorator

**Decorators**:

- `@CurrentUser()` — parameter decorator that extracts `AuthUser` from the request
- `@Roles(...roles)` — metadata decorator that `RolesGuard` reads via `Reflector`

Routes without `@Roles(...)` are accessible to any authenticated user. Routes without `@UseGuards(JwtAuthGuard)` are public.

## Data Isolation (Multi-Tenancy)

All data is scoped to an organisation. The rule:

1. The JWT payload carries `orgId`
2. `JwtStrategy` maps it to `authUser.organizationId`
3. Every controller passes `user.organizationId` to the service
4. Every repository method accepts `organizationId` as a parameter and includes it in every Prisma query

No cross-organisation data access is possible through the normal service/repository path.

## Database

- **Engine**: PostgreSQL 16
- **ORM**: Prisma 6
- **Schema**: `database/prisma/schema.prisma`
- **Migrations**: `database/prisma/migrations/`
- **Seed**: `database/prisma/seed.ts`

### Entity Relationship Summary

```
Organization ──< User ──< UserRole >── Role ──< RolePermission >── Permission
```

- One organisation has many users and many roles
- Users are unique by `(email, organizationId)` — the same email can exist in different orgs
- `UserRole` is the junction table linking users to roles within an org
- `RolePermission` defines which permissions each role has
- Permissions are global (not org-scoped); roles are org-scoped

## Infrastructure

`docker-compose.yml` defines the full local stack:

| Service | Image | Purpose |
|---|---|---|
| `postgres` | postgres:16-alpine | Primary database |
| `redis` | redis:7-alpine | Job queue |
| `api` | Built from `apps/api/Dockerfile` | REST API |
| `web` | Built from `apps/web/Dockerfile` | Next.js frontend |
| `worker` | Built from `apps/worker/Dockerfile` | BullMQ worker |

Each app has its own `Dockerfile`. The docker-compose file wires up `depends_on` health checks so the API and worker only start after PostgreSQL and Redis are healthy.

## CI/CD

GitHub Actions workflow at `.github/workflows/ci.yml`:

| Job | Trigger | What it does |
|---|---|---|
| `lint` | push/PR to main | ESLint + Prettier check |
| `typecheck` | push/PR to main | `tsc` across all packages |
| `test` | push/PR to main | Vitest unit tests with live postgres + redis |
| `e2e` | after test passes | Playwright E2E tests (Chromium) |

No CD pipeline exists yet — deployment is a Phase 9 deliverable.
