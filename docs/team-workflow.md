Add:

Team Workflow

Ownership

Ian:

* Architecture
* Prisma schema
* Database migrations
* BullMQ workers
* Daily QA domain logic

Coworker:

* Frontend pages
* Forms
* UI improvements
* Playwright tests
* Documentation

Shared:

* Bug fixes
* Reviews
* Refactoring discussions

⸻

Critical Rule

Only one person creates Prisma migrations.

Workflow:

1. Announce migration work.
2. Merge migration.
3. Team pulls latest main.
4. Run:


pnpm db:migrate
pnpm db:generate

Never create parallel migrations.

⸻

Before Starting Work

Every developer must run:

git checkout main
git pull origin main

pnpm install
pnpm lint
pnpm typecheck
pnpm test


Only start new work if everything is green.

⸻

End of Day

Before logging off:

git push origin feature/<ticket>

Update:

.claude/current-state.md

with:

* Completed work
* Current ticket
* Blockers