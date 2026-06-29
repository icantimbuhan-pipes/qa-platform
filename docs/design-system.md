# Design System

## Overview

The Pipes Operations Center uses TailwindCSS v4 with a custom token layer defined as CSS variables. All design decisions are expressed through these tokens — components never hardcode hex values.

The design language is intentionally dense and data-focused: a professional internal ops tool, not a marketing site.

## Theme

**Name**: Pipes Operations Center — Warm Light
**Character**: Warm off-white backgrounds, teal primary action colour, charcoal sidebar. Compact spacing, small type sizes, sharp 4px radius.

## Color Tokens

All tokens are defined in `apps/web/src/app/globals.css` under `:root`.

### Surface & Content

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| `background` | `--background` | `#F7F6F2` | Page background |
| `foreground` | `--foreground` | `#111827` | Default text |
| `card` | `--card` | `#FAFAF8` | Card/panel backgrounds |
| `card-foreground` | `--card-foreground` | `#111827` | Text on cards |
| `popover` | `--popover` | `#FAFAF8` | Dropdown/popover backgrounds |
| `popover-foreground` | `--popover-foreground` | `#111827` | Text in popovers |

### Primary Action (Teal)

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| `primary` | `--primary` | `#0F766E` | Primary buttons, active states, links |
| `primary-foreground` | `--primary-foreground` | `#FFFFFF` | Text on primary backgrounds |

### Secondary & Muted

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| `secondary` | `--secondary` | `#F0EFE9` | Secondary button backgrounds |
| `secondary-foreground` | `--secondary-foreground` | `#374151` | Text on secondary backgrounds |
| `muted` | `--muted` | `#F0EFE9` | Muted background areas |
| `muted-foreground` | `--muted-foreground` | `#6B7280` | Placeholder text, secondary labels |

### Accent

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| `accent` | `--accent` | `#CCFBF1` | Subtle highlight backgrounds |
| `accent-foreground` | `--accent-foreground` | `#134E4A` | Text on accent backgrounds |

### Semantic

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| `destructive` | `--destructive` | `#991B1B` | Error states, destructive actions |

### Borders & Inputs

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| `border` | `--border` | `#E5E3DC` | Component borders |
| `input` | `--input` | `#E5E3DC` | Input field borders |
| `ring` | `--ring` | `#0F766E` | Focus rings |

### Sidebar (Charcoal)

The sidebar uses a distinct palette for the dark left rail.

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| `sidebar` | `--sidebar` | `#1F2937` | Sidebar background |
| `sidebar-foreground` | `--sidebar-foreground` | `#F9FAFB` | Sidebar text |
| `sidebar-primary` | `--sidebar-primary` | `#0F766E` | Active sidebar item |
| `sidebar-primary-foreground` | `--sidebar-primary-foreground` | `#FFFFFF` | Text on active sidebar item |
| `sidebar-accent` | `--sidebar-accent` | `#263445` | Hover background in sidebar |
| `sidebar-accent-foreground` | `--sidebar-accent-foreground` | `#D1FAE5` | Text on hover sidebar items |
| `sidebar-border` | `--sidebar-border` | `#374151` | Dividers within the sidebar |

## Typography

| Role | Font | Variable |
|---|---|---|
| Sans (body, UI) | Inter | `--font-sans` → `var(--font-inter)` |
| Mono (code, IDs) | JetBrains Mono | `--font-mono` → `var(--font-jetbrains-mono)` |

Both fonts are loaded via `next/font/google` in `apps/web/src/app/layout.tsx` with `display: swap`.

**Global settings** (applied in `@layer base`):
- `-webkit-font-smoothing: antialiased`
- `font-feature-settings: "cv11", "ss01"` (Inter stylistic alternates)

## Spacing & Radius

| Token | Value | Usage |
|---|---|---|
| `--radius` (md) | `4px` | Default border radius |
| `--radius-sm` | `2px` | Tight elements (badges, chips) |
| `--radius-lg` | `6px` | Cards, modals |

## Status Colours

Used by `StatusBadge` for run states. These use Tailwind utility classes directly (not CSS variables) because they are semantic and tied to run lifecycle, not brand.

| Status | Dot class | Text class |
|---|---|---|
| `passed` | `bg-green-700` | `text-green-800` |
| `failed` | `bg-red-700` | `text-red-800` |
| `running` | `bg-teal-600` | `text-teal-700` |
| `scheduled` | `bg-amber-600` | `text-amber-800` |
| `skipped` | `bg-gray-400` | `text-gray-500` |

## Component Catalog

### Base UI — `apps/web/src/components/ui/`

These are shadcn/ui primitives adapted to the platform's design tokens.

| Component | File | Description |
|---|---|---|
| `Button` | `button.tsx` | Primary, secondary, ghost, destructive variants; sm/md/lg sizes |
| `Input` | `input.tsx` | Text input with border/ring tokens |
| `Label` | `label.tsx` | Form label, pairs with Input |
| `Card` | `card.tsx` | Surface container with `card` token background |
| `Badge` | `badge.tsx` | Small label chip; default, secondary, destructive variants |
| `Avatar` | `avatar.tsx` | User avatar with fallback initials |
| `Table` | `table.tsx` | `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` |
| `DropdownMenu` | `dropdown-menu.tsx` | Radix-based dropdown with trigger/content/item |
| `Separator` | `separator.tsx` | Horizontal or vertical divider |

### Shell — `apps/web/src/components/shell/`

| Component | File | Props | Description |
|---|---|---|---|
| `AppShell` | `app-shell.tsx` | `children`, `userEmail`, `userRole` | Full-page layout — Sidebar + Header + scrollable main area |
| `Sidebar` | `sidebar.tsx` | — | 220px left nav; brand mark, grouped navigation sections |
| `Header` | `header.tsx` | `userEmail`, `userRole` | Top bar; breadcrumb area + `UserNav` |

All authenticated pages must be wrapped in `<AppShell>`.

### Ops — `apps/web/src/components/ops/`

Ops-specific building blocks for data-dense pages.

| Component | File | Props | Description |
|---|---|---|---|
| `PageHeader` | `page-header.tsx` | `title`, `description?`, `actions?` | Page title row with optional action slot (right-aligned) |
| `MetricPanel` | `metric-panel.tsx` | `label`, `value`, `delta?`, `trend?` | Single KPI card; `delta` shows change, `trend` shows direction |
| `EmptyState` | `empty-state.tsx` | `title`, `description?`, `action?` | Centered empty state with optional CTA button |
| `LoadingState` | `loading-state.tsx` | — | Full-area loading indicator for async content |
| `StatusBadge` | `status-badge.tsx` | `status: RunStatus`, `className?` | Dot + label badge for run lifecycle states |

### Nav — `apps/web/src/components/nav/`

| Component | File | Props | Description |
|---|---|---|---|
| `UserNav` | `user-nav.tsx` | `email`, `role` | Avatar dropdown in the Header; shows user info and logout action |

## Sidebar Navigation Structure

The sidebar nav is defined as a static array in `apps/web/src/components/shell/sidebar.tsx`.

```
[untitled]
  Dashboard

QA Center
  Test Runs      → /runs
  Test Cases     → /cases
  Test Suites    → /suites

Reports
  Summary        → /reports/summary
  Trends         → /reports/trends

Platform
  Automation     → /automation
  Administration → /administration
  Settings       → /settings
```

## Usage Rules

1. **Never hardcode hex values** — always use CSS variable tokens via Tailwind (`bg-primary`, `text-muted-foreground`, etc.)
2. **Sidebar uses sidebar tokens** — `bg-sidebar`, `text-sidebar-foreground`, never standard `bg-gray-*`
3. **All authenticated pages use `AppShell`** — do not build custom layouts for authenticated pages
4. **Empty states use `EmptyState`** — do not build ad hoc empty state UI
5. **Loading states use `LoadingState`** — do not build ad hoc spinners
6. **Status indicators use `StatusBadge`** — do not build custom status chips

## Adding New Components

1. Check if a shadcn/ui primitive covers the need first
2. Build on top of existing primitives (compose, don't replace)
3. Place in the appropriate category folder (`ui/`, `shell/`, `ops/`, `nav/`, or a new feature folder)
4. Export the component directly from its file (no barrel re-exports within a category folder)
5. When the same component is needed by a second frontend app, move it to `@qa/ui`

## Dark Mode

A `dark` CSS variant is configured (`@custom-variant dark (&:is(.dark *))`). Dark mode color tokens are **not yet defined**. Do not implement dark mode until the token set is established.
