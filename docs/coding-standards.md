# Coding Standards

## Language & Runtime

- TypeScript everywhere — strict mode, `"noUncheckedIndexedAccess": true`
- No `any` — use `unknown` and narrow, or define proper types in `@qa/types`
- Node.js `>=22.0.0`, pnpm `>=9.0.0`

## General Principles

- Feature-first organisation — code is grouped by domain, not layer
- Edit existing files rather than creating new ones
- Delete unused code — no backwards-compatibility shims or `// removed` comments
- No comments unless the WHY is non-obvious (a hidden constraint, a workaround, a surprising invariant)
- Do not design for hypothetical future requirements — solve the problem at hand

---

## NestJS (apps/api)

### Module Structure

Every feature module follows this exact layout. Do not deviate.

```
src/
└── feature/
    ├── feature.module.ts         # DI wiring — imports, providers, controllers, exports
    ├── feature.controller.ts     # Route handlers only — validates input, delegates to service
    ├── feature.service.ts        # All business logic — throws NestJS exceptions
    ├── feature.repository.ts     # All Prisma queries — always scoped by organizationId
    └── dto/
        ├── create-feature.dto.ts    # Input DTO with class-validator decorators
        ├── update-feature.dto.ts    # Partial update DTO
        └── feature-response.dto.ts  # Output DTO with @ApiProperty decorators
```

### Controllers

Controllers route HTTP requests to the correct service method. Nothing else.

```typescript
// ✅ Correct — controller delegates entirely
@Get(':id')
@Roles('Admin', 'QALead')
@ApiOperation({ summary: 'Get user by ID' })
findOne(@Param('id') id: string, @CurrentUser() user: AuthUser): Promise<UserResponseDto> {
  return this.usersService.findOne(id, user.organizationId);
}

// ❌ Wrong — no logic in controllers
@Get(':id')
async findOne(@Param('id') id: string) {
  const user = await this.prisma.user.findUnique({ where: { id } });
  if (!user) throw new NotFoundException();
  return user;
}
```

Rules:
- Every controller class-level must have `@ApiTags(...)` and `@ApiBearerAuth()` (if protected)
- Protected routes must have `@UseGuards(JwtAuthGuard, RolesGuard)`
- Use `@Roles(...)` to specify minimum required role; omit for any-authenticated-user access
- Use `@CurrentUser()` to read the authenticated user — never read from the request object directly

### Services

Services own all business logic. They call repositories for data access and throw NestJS built-in exceptions.

```typescript
// ✅ Correct — service handles logic and throws typed exceptions
async findOne(id: string, organizationId: string): Promise<UserResponseDto> {
  const user = await this.usersRepository.findById(id, organizationId);
  if (!user) throw new NotFoundException('User not found');
  return this.toResponse(user);
}
```

Use these NestJS exceptions:
- `NotFoundException` — resource does not exist
- `BadRequestException` — invalid input not caught by validation
- `ForbiddenException` — authorisation failure
- `ConflictException` — resource already exists (e.g., duplicate email)
- `UnauthorizedException` — invalid credentials (auth only)

### Repositories

Repositories contain Prisma queries only. Every query must be scoped to `organizationId`.

```typescript
// ✅ Correct — always includes organizationId
async findById(id: string, organizationId: string) {
  return this.prisma.user.findFirst({
    where: { id, organizationId },
    include: { userRoles: { include: { role: true } } },
  });
}

// ❌ Wrong — missing tenant scope
async findById(id: string) {
  return this.prisma.user.findUnique({ where: { id } });
}
```

### DTOs

- **Input DTOs**: use `class-validator` decorators (`@IsString()`, `@IsEmail()`, `@IsUUID()`, etc.)
- **Response DTOs**: use `@ApiProperty()` for Swagger documentation; use `class` (not interface) so `TransformInterceptor` can serialise correctly

### Response Shape

All API responses are automatically shaped by `TransformInterceptor` and `AllExceptionsFilter`.

```typescript
// Success (single entity)
{ "data": { ...entity } }

// Success (paginated list)
{ "data": [...entities], "meta": { "total": 42, "page": 1, "limit": 20, "totalPages": 3 } }

// Error
{ "statusCode": 404, "message": "User not found", "timestamp": "...", "path": "/v1/users/abc" }
```

Never return raw Prisma objects from controllers — always map to a response DTO.

### Versioning

All routes are versioned via URI prefix. The version is set at the controller level:

```typescript
@Controller({ path: 'users', version: '1' })
```

This produces routes at `/v1/users`. All future modules must use `version: '1'` until a breaking change requires `version: '2'`.

---

## Next.js (apps/web)

### Route Structure

```
src/app/
├── (auth)/          # Public pages — no auth required
│   └── login/
│       └── page.tsx
├── (protected)/     # Authenticated pages — protected by middleware
│   └── dashboard/
│       └── page.tsx
├── unauthorized/    # RBAC denial page
│   └── page.tsx
├── layout.tsx       # Root layout — fonts, metadata
└── globals.css      # Design tokens
```

All new feature pages go inside `(protected)/`.

### Route Protection

`src/middleware.ts` enforces auth on all protected routes by checking the `qa_token` cookie. When adding new routes under `(protected)/`, add the route prefix to `PROTECTED_PREFIXES` in the middleware.

### Server Components vs Client Components

**Default to server components.** Add `'use client'` only when you need:
- React hooks (`useState`, `useEffect`, `useActionState`, `usePathname`, etc.)
- Browser APIs
- Event handlers attached to elements

### Data Fetching

**Server components** — fetch directly using `apiFetch()`:

```typescript
// app/(protected)/feature/page.tsx
import { cookies } from 'next/headers';
import { apiFetch } from '@/lib/auth';

export default async function FeaturePage() {
  const token = (await cookies()).get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch('/v1/feature', token, { cache: 'no-store' });
  if (!res.ok) redirect('/login');

  const { data } = await res.json();
  // ...
}
```

**Mutations** — use server actions:

```typescript
// src/actions/feature.actions.ts
'use server';

export async function createFeatureAction(
  _prevState: FeatureState,
  formData: FormData,
): Promise<FeatureState> {
  // validate, call API, return state
}
```

Server action return types must be plain serialisable objects (no class instances, no `Date` without serialisation).

### Component Organisation

```
src/components/
├── ui/          # shadcn/ui primitives
├── shell/       # AppShell, Sidebar, Header
├── ops/         # PageHeader, MetricPanel, EmptyState, LoadingState, StatusBadge
├── nav/         # UserNav
└── [feature]/   # Feature-specific components (e.g. runs/, cases/)
```

Every authenticated page must be wrapped in `<AppShell>`.

---

## Shared Types (@qa/types)

- **All types shared between API and web live in `@qa/types`** — never cross-import between `apps/`
- Model types go in `packages/types/src/models.ts`
- API contract types go in `packages/types/src/api.ts`
- Export everything from `packages/types/src/index.ts`
- Use Zod for types that need runtime validation; export both the schema and the inferred type:

```typescript
// ✅ Correct pattern
export const ThingSchema = z.object({ id: z.string().uuid(), name: z.string() });
export type Thing = z.infer<typeof ThingSchema>;
```

---

## Testing

### Unit Tests (Vitest)

**Required for every service and repository.** Tests live alongside the source file.

```
src/auth/
├── auth.service.ts
├── auth.service.spec.ts   ← unit test
└── auth.module.ts
```

**NestJS service tests** use `Test.createTestingModule` and mock all dependencies:

```typescript
describe('AuthService', () => {
  let service: AuthService;
  let usersRepo: { findByEmail: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    usersRepo = { findByEmail: vi.fn() };

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersRepository, useValue: usersRepo },
        { provide: JwtService, useValue: { sign: vi.fn().mockReturnValue('token') } },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('throws UnauthorizedException when user not found', async () => {
    usersRepo.findByEmail.mockResolvedValue(null);
    await expect(service.login({ email: 'a@b.com', password: 'pw' }))
      .rejects.toThrow(UnauthorizedException);
  });
});
```

Rules:
- Mock `PrismaService` / repositories — never hit a real database in unit tests
- One `describe` block per class
- Test all branches: success path, not-found, wrong input, RBAC failure
- Use `vi.fn()` not `jest.fn()`

### E2E Tests (Playwright)

Located in `apps/web/e2e/`. Required for all critical user flows.

```
apps/web/
└── e2e/
    ├── auth.spec.ts        # Login, logout, protected route redirect
    └── [feature].spec.ts   # Per-feature critical path
```

Playwright config at `apps/web/playwright.config.ts`:
- `baseURL`: `http://localhost:3000`
- Browser: Chromium only
- Traces on first retry

Use `docker/docker-compose.test.yml` for an isolated test database.

### CI Requirements

A PR cannot merge unless all of the following pass:

1. `pnpm lint` — no ESLint errors
2. `pnpm format:check` — all files properly formatted
3. `pnpm typecheck` — no TypeScript errors
4. `pnpm test` — all unit tests pass
5. `pnpm test:e2e` — all E2E tests pass (runs after the above four)

---

## Workflow

Every feature follows this sequence (from CLAUDE.md):

1. **Database schema** — add/modify Prisma models, create migration
2. **Backend API** — module, controller, service, repository, DTOs
3. **Frontend UI** — server component page, client components, server actions
4. **RBAC permissions** — apply `@Roles(...)` guards; update seed if new permissions needed
5. **Tests** — unit tests for service + repository; E2E for critical flow
6. **Documentation** — update `docs/modules.md` status; update `docs/roadmap.md`

Do not open a PR that skips any of these steps.

### Branch Naming

```
feature/short-description    # new functionality
fix/short-description        # bug fix
chore/short-description      # tooling, deps, docs
```

### PR Requirements

- Title: short, imperative ("add user creation API")
- Body: what changed, why, how to test
- All CI jobs green
- Relevant documentation updated

---

## Formatting & Linting

Prettier and ESLint are configured at the workspace root.

```bash
pnpm lint          # check
pnpm format        # fix
pnpm format:check  # check without writing
```

Prettier runs on `**/*.{ts,tsx,js,json,md}`. The Tailwind plugin is enabled to enforce consistent class ordering.
