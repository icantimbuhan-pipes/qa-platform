# Product Roadmap

## Vision

A single platform where the Pipes.ai engineering and QA team can define test cases, execute test runs, validate SMS provider behaviour, and automate quality workflows — with full audit trail, RBAC, and reporting.

## Phase Status Key

| Symbol | Meaning |
|---|---|
| ✅ | Complete |
| ⚙️ | In progress |
| ⬜ | Planned |

---

## Phase 1 — Infrastructure ✅

Foundation: monorepo, containerisation, CI, shared packages.

| Deliverable | Status |
|---|---|
| pnpm workspace monorepo | ✅ |
| Docker Compose (postgres, redis, api, web, worker) | ✅ |
| GitHub Actions CI (lint, typecheck, unit tests, E2E) | ✅ |
| NestJS API scaffold (versioning, global pipes/filters/interceptors, Swagger) | ✅ |
| Next.js App Router scaffold | ✅ |
| BullMQ worker scaffold | ✅ |
| Prisma schema and migrations infrastructure | ✅ |
| `@qa/types` package | ✅ |
| `@qa/ui` package scaffold | ✅ |
| `@qa/utils` package scaffold | ✅ |

---

## Phase 2 — Design System & App Shell ✅

Visual identity, layout, and reusable UI building blocks.

| Deliverable | Status |
|---|---|
| Design tokens (globals.css — warm light palette) | ✅ |
| App Shell (Sidebar + Header) | ✅ |
| Sidebar navigation (all sections defined) | ✅ |
| shadcn/ui base components (Button, Input, Label, Card, Badge, Avatar, Table, DropdownMenu, Separator) | ✅ |
| Ops components (PageHeader, MetricPanel, EmptyState, LoadingState, StatusBadge) | ✅ |
| UserNav component | ✅ |
| docs/design-system.md | ✅ |

---

## Phase 3 — Authentication & RBAC ✅

Secure login, session management, and role enforcement.

| Deliverable | Status |
|---|---|
| JWT login / logout | ✅ |
| httpOnly cookie session (`qa_token`) | ✅ |
| JWT strategy + `JwtAuthGuard` | ✅ |
| `RolesGuard` + `@Roles()` decorator | ✅ |
| `@CurrentUser()` decorator | ✅ |
| Seeded roles and permissions | ✅ |
| Login page UI | ✅ |
| Next.js middleware route protection (all protected routes) | ✅ |
| Role-based sidebar visibility | ✅ |
| JWT refresh token | ⬜ |

---

## Phase 4 — Administration Domain ✅

Admins can manage users, API configurations, and review the audit trail.

| Deliverable | Status |
|---|---|
| Prisma schema: `api_configurations`, `audit_logs` | ✅ |
| `@qa/types`: `ApiProvider`, `ApiEnvironment`, `AuditAction`, `ApiConfiguration`, `AuditLog` | ✅ |
| Users API — full CRUD + status toggle + role assignment | ✅ |
| Users UI — list, create, edit, deactivate (`/administration/users`) | ✅ |
| Organisations API — update settings (name, branding) | ✅ |
| Organisation Settings UI (`/administration/settings`) | ✅ |
| API Configurations API — full CRUD, key masked in responses | ✅ |
| API Configurations UI — list, create, edit (`/administration/api-configs`) | ✅ |
| Audit Log API — paginated GET with action filter | ✅ |
| Audit Log UI — paginated list with action filter (`/administration/audit-log`) | ✅ |
| Administration layout with sub-navigation | ✅ |
| Unit tests: AuditLogsService, UsersService, ApiConfigurationsService (17 tests) | ✅ |

---

## Phase 5 — QA Module ⬜

Core QA capability: defining and executing test cases.

| Deliverable | Status |
|---|---|
| Database schema: `test_cases`, `test_suites`, `test_runs`, `run_results` | ⬜ |
| Test Cases API (CRUD) + UI (`/cases`) | ⬜ |
| Test Suites API (CRUD) + UI (`/suites`) | ⬜ |
| Test Runs API (create, start, complete, fail) + UI (`/runs`) | ⬜ |
| Run Results (per-case result within a run) | ⬜ |
| Dashboard metrics (wired to real data) | ⬜ |
| Unit + integration tests | ⬜ |

---

## Phase 6 — Reports Module ⬜

Visibility into QA outcomes over time.

| Deliverable | Status |
|---|---|
| Run Summary API + UI (`/reports/summary`) | ⬜ |
| Trend Analysis API + UI (`/reports/trends`) | ⬜ |
| CSV Export | ⬜ |

---

## Phase 7 — SMS Module ⬜

Validate SMS provider behaviour as part of the QA workflow.

| Deliverable | Status |
|---|---|
| Provider registry schema (`sms_providers`) | ⬜ |
| Provider configuration UI (Telgorithm, Commio, Signalmash) | ⬜ |
| Outbound send log | ⬜ |
| Inbound receive log | ⬜ |
| SMS validation runs (execute QA checks against providers) | ⬜ |

---

## Phase 8 — Automation Module ⬜

Scheduled and event-driven test execution.

| Deliverable | Status |
|---|---|
| BullMQ job definitions (within worker app) | ⬜ |
| Scheduled run triggers (cron) | ⬜ |
| Webhook endpoint to trigger a run from external events | ⬜ |
| Automation UI (`/automation`) | ⬜ |

---

## Phase 9 — Monitoring, Analytics & Production ⬜

Operational visibility and production deployment.

| Deliverable | Status |
|---|---|
| Audit log (`audit_logs` table + UI) | ⬜ |
| System health dashboard | ⬜ |
| CD pipeline (staging environment) | ⬜ |
| CD pipeline (production environment) | ⬜ |
| Environment variable documentation (production) | ⬜ |
