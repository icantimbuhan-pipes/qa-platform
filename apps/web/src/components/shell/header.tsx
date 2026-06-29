'use client';

import { Search, Bell } from 'lucide-react';
import { logoutAction } from '@/actions/auth.actions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  userEmail: string;
  userRole: string;
  orgName?: string;
}

export function Header({ userEmail, userRole, orgName = 'Pipes.ai' }: HeaderProps) {
  const initials = userEmail.slice(0, 2).toUpperCase();

  return (
    <header className="flex h-12 shrink-0 items-center gap-4 border-b border-border bg-card px-4">
      {/* Search */}
      <div className="flex flex-1 items-center gap-2 rounded border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground">
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="text-xs">Search runs, cases, suites…</span>
        <kbd className="ml-auto rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      {/* Org badge */}
      <span className="rounded border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground">
        {orgName}
      </span>

      {/* Notifications */}
      <button
        className="flex h-8 w-8 items-center justify-center rounded border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
      </button>

      {/* User */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label="User menu"
          >
            {initials}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="font-normal">
            <p className="truncate text-sm font-medium">{userEmail}</p>
            <p className="text-xs text-muted-foreground">{userRole}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <form action={logoutAction} className="w-full">
              <button type="submit" className="w-full text-left text-sm">
                Sign out
              </button>
            </form>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
