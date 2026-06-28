# QA Platform Engineering Rules

## Technology Stack

- TypeScript everywhere
- Next.js App Router
- NestJS backend
- PostgreSQL + Prisma
- Docker
- pnpm workspaces
- TailwindCSS
- Vitest + Playwright

## Architecture

- Feature-first organization
- No business logic in controllers
- Services contain business logic
- Repository pattern for data access
- Shared types live in packages/types
- Shared UI lives in packages/ui

## Security

- JWT authentication
- RBAC (Admin, QA Lead, User)
- Organization-aware data model
- Passwords hashed with bcrypt

## Quality

- TypeScript strict mode
- No `any`
- Unit tests required
- E2E tests for critical flows
- Documentation updated with every feature

## Workflow

For every feature:

1. Database schema
2. Backend API
3. Frontend UI
4. RBAC permissions
5. Tests
6. Documentation