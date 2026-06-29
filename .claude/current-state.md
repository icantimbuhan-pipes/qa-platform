Current State

Platform

Stack

* Next.js (apps/web)
* NestJS (apps/api)
* BullMQ Workers (apps/worker)
* Prisma + PostgreSQL
* TypeScript Monorepo (pnpm)

⸻

Completed

Foundation

✅ Monorepo architecture

✅ Authentication & RBAC

✅ Administration module

✅ API Configurations

✅ Audit Logs

Daily QA MVP

✅ QA Providers

✅ QA Checklists

✅ QA Runs

✅ BullMQ execution

✅ Heavy Khomp executor

✅ Live Run UI

✅ History UI

✅ Slack reports

✅ Manual Slack resend

Quality

✅ 88 tests passing

✅ pnpm typecheck clean

✅ pnpm lint clean

⸻

Current Work

🎯 Phase 5 — Provider Migration

Remaining Providers

* Heavy FS
* Lite Khomp
* Lite FS
* TBI Khomp
* TBI FS
* Signalmash Khomp
* Signalmash FS
* Accident Office
* SMS Signalmash
* SMS AI Signalmash

⸻

Architecture Decisions

Legacy → New Mapping

Legacy Python:

* providers/heavy_khomp.py
* providers/heavy_fs.py
* providers/lite_khomp.py
* providers/lite_fs.py
* providers/tbi_khomp.py
* providers/tbi_fs.py
* providers/signalmash_khomp.py
* providers/signalmash_fs.py
* providers/accident_office.py
* providers/sms_signalmash.py
* providers/sms_ai_signalmash.py

New TypeScript:

* provider-executors/heavy-khomp.executor.ts
* provider-executors/heavy-fs.executor.ts
* provider-executors/lite-khomp.executor.ts
* provider-executors/lite-fs.executor.ts
* provider-executors/tbi-khomp.executor.ts
* provider-executors/tbi-fs.executor.ts
* provider-executors/signalmash-khomp.executor.ts
* provider-executors/signalmash-fs.executor.ts
* provider-executors/accident-office.executor.ts
* provider-executors/sms-signalmash.executor.ts
* provider-executors/sms-ai-signalmash.executor.ts

The new platform replaces the legacy Python Daily QA system.

Do not introduce Python services into the new architecture.

All new work must follow:

API → Worker → UI → Tests → Docs

⸻

Future

Phase 6 — Scheduling

* Scheduled Daily QA
* Hourly QA
* Cron jobs
* Manual overrides
* Weekday-only schedules

Phase 7 — Analytics

* Dashboard
* Charts
* CSV exports
* Trends
* Pass/Fail analytics

⸻

Team Rules

* No direct commits to main.
* One ticket per branch.
* One ticket per Claude session.
* No unrelated refactors.
* Update documentation after each completed ticket.

Before every PR:

* pnpm test
* pnpm typecheck
* pnpm lint

⸻

Current Status

MVP Status: ✅ COMPLETE

Completed:

* Provider management
* Checklist management
* Run orchestration
* BullMQ execution
* Heavy Khomp integration
* Run history
* Slack reporting