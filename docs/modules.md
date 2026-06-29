# Module Registry

Canonical reference for all platform modules. Updated whenever a module changes status.

## Status Key

| Symbol | Meaning |
|---|---|
| ✅ | Complete and tested |
| ⚙️ | Implemented, not fully tested or missing endpoints |
| ⬜ | Planned — not yet started |

---

## Authentication ⚙️

**Purpose**: Authenticate users and issue JWT session tokens.

**DB tables**: none (reads `users`, `user_roles`, `roles`)

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `POST` | `/v1/auth/login` | Public | — | Login with email + password; returns JWT + user |
| `GET` | `/v1/auth/me` | JWT | Any | Return the current authenticated user |

**Web routes**: `/login`

**Files**:
- `apps/api/src/auth/`
- `apps/web/src/app/(auth)/login/`
- `apps/web/src/actions/auth.actions.ts`

**Missing**:
- JWT refresh token
- Password reset flow

---

## Users ✅

**Purpose**: Manage user accounts within an organisation. All queries are scoped by `organizationId`.

**DB tables**: `users`, `user_roles`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/users` | JWT | Admin | List all users in the organisation |
| `POST` | `/v1/users` | JWT | Admin | Create a new user with initial role and hashed password |
| `GET` | `/v1/users/:id` | JWT | Admin, QALead | Get a single user by ID (org-scoped) |
| `PATCH` | `/v1/users/:id` | JWT | Admin | Update user name or email |
| `PATCH` | `/v1/users/:id/status` | JWT | Admin | Activate or deactivate a user |
| `POST` | `/v1/users/:id/roles/:roleType` | JWT | Admin | Assign a role to a user |
| `PATCH` | `/v1/users/:id/roles/:roleType/remove` | JWT | Admin | Remove a role from a user (min 1 role enforced) |

**Web routes**: `/administration/users`, `/administration/users/new`, `/administration/users/:id`

**Files**:
- `apps/api/src/users/`
- `apps/web/src/app/(protected)/administration/users/`
- `apps/web/src/actions/administration.actions.ts`

---

## Organisations ✅

**Purpose**: Represent the tenant unit. Each user belongs to exactly one organisation.

**DB tables**: `organizations`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/organizations/:id` | JWT | Admin | Get organisation by ID (must match caller's org) |
| `PATCH` | `/v1/organizations/:id` | JWT | Admin | Update name, website, logoUrl, primaryColor (slug immutable) |

**Web routes**: `/administration/settings`

**Files**:
- `apps/api/src/organizations/`
- `apps/web/src/app/(protected)/administration/settings/`

---

## Roles & Permissions ⚙️

**Purpose**: Define what each role can do and assign roles to users.

**DB tables**: `roles`, `permissions`, `user_roles`, `role_permissions`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/roles` | JWT | Admin | List roles with their permissions (org-scoped) |
| `POST` | `/v1/roles/:roleId/assign/:userId` | JWT | Admin | Assign a role to a user |

**Seeded permissions**:

| Permission | Description |
|---|---|
| `users:read` | View users in organisation |
| `users:write` | Create and update users |
| `organizations:read` | View organisation details |
| `roles:read` | View roles and permissions |
| `roles:write` | Assign roles to users |
| `tests:read` | View test runs and results |
| `tests:write` | Create and update test runs |
| `api-configurations:read` | View API configurations |
| `api-configurations:write` | Create and manage API configurations |
| `audit-log:read` | View the audit log |

**Seeded role assignments**:

| Role | Permissions |
|---|---|
| Admin | All 10 permissions |
| QALead | `users:read`, `tests:read`, `tests:write` |
| User | `tests:read` |

**Files**:
- `apps/api/src/roles/`

**Missing**:
- Unit tests
- Permission management UI

---

## API Configurations ✅

**Purpose**: Store and manage external API credentials for SMS providers. API key is stored encrypted-at-rest and only the last 4 characters are returned in responses.

**DB tables**: `api_configurations`

**Providers**: Telgorithm, Commio, Signalmash, HeavyKhomp, HeavyFS, LiteKhomp, LiteFS

**Environments**: Production, Staging, Development

**Unique constraint**: `(organizationId, provider, environment)`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/api-configurations` | JWT | Admin | List all configurations (apiKey masked) |
| `POST` | `/v1/api-configurations` | JWT | Admin | Create a configuration |
| `GET` | `/v1/api-configurations/:id` | JWT | Admin | Get single configuration |
| `PATCH` | `/v1/api-configurations/:id` | JWT | Admin | Update (omit apiKey to keep existing key) |
| `DELETE` | `/v1/api-configurations/:id` | JWT | Admin | Delete a configuration |

**Web routes**: `/administration/api-configs`, `/administration/api-configs/new`, `/administration/api-configs/:id`

**Files**:
- `apps/api/src/api-configurations/`
- `apps/web/src/app/(protected)/administration/api-configs/`

---

## Audit Log ✅

**Purpose**: Immutable record of all administrative actions. Written by other services; read-only via API.

**DB tables**: `audit_logs`

**Tracked actions**: `USER_LOGIN`, `USER_CREATED`, `USER_UPDATED`, `USER_DEACTIVATED`, `USER_REACTIVATED`, `ROLE_ASSIGNED`, `ROLE_REMOVED`, `ORGANIZATION_UPDATED`, `API_CONFIG_CREATED`, `API_CONFIG_UPDATED`, `API_CONFIG_DELETED`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/audit-logs` | JWT | Admin | List audit logs (paginated, filterable by action) |

**Query params**: `page`, `limit` (max 100), `action`

**Web routes**: `/administration/audit-log`

**Files**:
- `apps/api/src/audit-logs/`
- `apps/web/src/app/(protected)/administration/audit-log/`

---

## Daily QA — Providers ✅

**Purpose**: Register and manage the telephony/webhook providers used during QA runs.

**DB tables**: `qa_providers`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/qa-providers` | JWT | Any | List providers (org-scoped) |
| `POST` | `/v1/qa-providers` | JWT | Admin, QALead | Create provider |
| `GET` | `/v1/qa-providers/:id` | JWT | Any | Get provider |
| `PATCH` | `/v1/qa-providers/:id` | JWT | Admin, QALead | Update provider |
| `DELETE` | `/v1/qa-providers/:id` | JWT | Admin | Delete provider |

**Files**: `apps/api/src/qa-providers/`

---

## Daily QA — Checklists ✅

**Purpose**: Define the structured test scripts (sections → items → sub-calls) executed during a QA run.

**DB tables**: `qa_checklists`, `qa_sections`, `qa_items`, `qa_sub_calls`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/qa-checklists` | JWT | Any | List checklists (org-scoped, with counts) |
| `POST` | `/v1/qa-checklists` | JWT | Admin, QALead | Create checklist |
| `GET` | `/v1/qa-checklists/:id` | JWT | Any | Get checklist with full section/item tree |
| `PATCH` | `/v1/qa-checklists/:id` | JWT | Admin, QALead | Update checklist |
| `DELETE` | `/v1/qa-checklists/:id` | JWT | Admin, QALead | Delete checklist |
| `POST` | `/v1/qa-checklists/:id/sections` | JWT | Admin, QALead | Add section (order auto-assigned) |
| `PATCH` | `/v1/qa-sections/:id` | JWT | Admin, QALead | Update section |
| `DELETE` | `/v1/qa-sections/:id` | JWT | Admin, QALead | Delete section |
| `POST` | `/v1/qa-sections/:id/items` | JWT | Admin, QALead | Add item (order auto-assigned) |
| `PATCH` | `/v1/qa-items/:id` | JWT | Admin, QALead | Update item |
| `DELETE` | `/v1/qa-items/:id` | JWT | Admin, QALead | Delete item |

**Web routes**: `/qa/checklists`, `/qa/checklists/:id`

**Files**: `apps/api/src/qa-checklists/`, `apps/web/src/app/(protected)/qa/checklists/`

---

## Daily QA — Runs ⚙️

**Purpose**: Create and track QA run executions against a checklist and provider. Each run seeds one `QaRunResult` row per checklist item so results can be recorded per item.

**DB tables**: `qa_runs`, `qa_run_results`

**Lifecycle**: `Pending` → `Running` → `Passed` / `Failed` / `Cancelled`

**API routes**:

| Method | Route | Auth | Roles | Description |
|---|---|---|---|---|
| `GET` | `/v1/qa-runs` | JWT | Any | List runs (org-scoped, ordered by createdAt desc) |
| `POST` | `/v1/qa-runs` | JWT | Any | Create run — validates checklist + provider in org, seeds result rows |
| `GET` | `/v1/qa-runs/:id` | JWT | Any | Get run with all results (ordered by section order, then item order) |
| `PATCH` | `/v1/qa-runs/:id` | JWT | Any | Update status and/or notes |

**Files**: `apps/api/src/qa-runs/`

**Missing**:
- Frontend pages (`/qa/daily-run`, `/qa/history`)
- Per-result update endpoint (`PATCH /v1/qa-run-results/:id`)
- BullMQ job dispatch on run create
- Slack notification on run complete

---

## Reports ⬜

**Purpose**: Aggregate and visualise QA outcomes.

**DB tables**: (derived — no new tables)

| Sub-module | API route | Web route |
|---|---|---|
| Summary | `GET /v1/reports/summary` | `/reports/summary` |
| Trends | `GET /v1/reports/trends` | `/reports/trends` |
| CSV Export | `GET /v1/reports/export` | (download trigger) |

---

## SMS ⬜

**Purpose**: Manage SMS provider configurations and validate provider behaviour.

**DB tables**: (planned) `sms_providers`, `sms_messages`

**Sub-modules**:

| Sub-module | Description |
|---|---|
| Providers | Register and configure Telgorithm, Commio, Signalmash |
| Send Logs | View outbound SMS message history |
| Receive Logs | View inbound SMS message history |
| Validation Runs | Execute QA checks against a configured provider |

**Web routes**: (planned, under `/administration` or dedicated `/sms`)

---

## Automation ⬜

**Purpose**: Schedule and trigger test runs automatically.

**DB tables**: (planned) `job_definitions`, `schedules`

**Infrastructure**: BullMQ worker in `apps/worker` (scaffold in place)

| Sub-module | Description |
|---|---|
| Job Queue | BullMQ job processor definitions |
| Schedules | Cron-based run triggers |
| Webhooks | `POST /v1/webhooks/run` — trigger run from external event |

**Web routes**: `/automation`

---

## Administration ✅

**Purpose**: Organisation-level settings, API key management, and audit trail.

**DB tables**: `api_configurations`, `audit_logs`

| Sub-module | Status | Web route |
|---|---|---|
| Organisation Settings | ✅ | `/administration/settings` |
| User Management | ✅ | `/administration/users` |
| API Configurations | ✅ | `/administration/api-configs` |
| Audit Log | ✅ | `/administration/audit-log` |

**Web routes**: `/administration` (redirects to `/administration/users`)

**Layout**: `apps/web/src/app/(protected)/administration/layout.tsx` — sub-navigation tabs, Admin-only guard
