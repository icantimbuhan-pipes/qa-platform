Ticket Workflow

Standard Claude Prompt

Use this for every ticket.

Read

* .claude/current-state.md
* .claude/skills/low-token.md

Do not read additional files unless required by the ticket.

⸻

Assume

* Existing architecture is approved.
* Previous decisions remain valid.
* Documentation is the source of truth.
* Do not redesign previous work.
* Do not modify unrelated modules.
* Do not touch another developer’s files without approval.

⸻

Goal

Implement only the assigned ticket.

⸻

Rules

* One ticket only.
* No future planning.
* No additional abstractions.
* No architecture discussions unless blocked.
* No unrelated refactors.
* No Prisma migrations unless explicitly assigned.
* Read only files relevant to the current ticket.
* Keep responses concise.
* Prefer implementation over explanation.

⸻

Done When

The ticket is complete only if:

* pnpm lint passes
* pnpm typecheck passes
* pnpm test passes
* Documentation is updated if required
* No unrelated files are modified

⸻

Output Format

Changed:

* file list only

Commands:

* pnpm lint
* pnpm typecheck
* pnpm test

Questions:

* only if blocked

⸻

Example Usage

Ticket 4A.2 — BullMQ Integration

Prompt:
Read:
- .claude/current-state.md
- .claude/skills/low-token.md

Implement Ticket 4A.2 only.

GOAL:
Integrate BullMQ for QaRuns.

SCOPE:
- Queue definitions
- Worker processor
- Job payload types
- Unit tests

DO NOT:
- Build frontend pages
- Add Slack integration
- Add scheduling
- Add analytics
- Refactor unrelated modules

OUTPUT:
Changed:
- file list only

Commands:
- pnpm lint
- pnpm typecheck
- pnpm test

Questions:
- only if blocked


Team Rules

* One branch = one ticket.
* One PR = one ticket.
* One developer owns Prisma migrations.
* Update .claude/current-state.md after every completed ticket.
* Never push directly to main.
* Run quality checks before opening a PR.

⸻

Commit Message Convention

Features:
git commit -m "feat: add qa run worker processor"

Fixes:
git commit -m "fix: correct provider validation"

Documentation:
git commit -m "docs: update onboarding guide"

Refactoring:
git commit -m "refactor: simplify qa run repository"

