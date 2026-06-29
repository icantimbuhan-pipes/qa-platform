'use client';

import { useActionState } from 'react';
import { loginAction } from '@/actions/auth.actions';
import type { LoginState } from '@/actions/auth.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-primary text-[11px] font-bold text-primary-foreground">
            P
          </div>
          <span className="text-sm font-semibold text-foreground">Pipes Operations Center</span>
        </div>

        {/* Card */}
        <div className="rounded border border-border bg-card p-6">
          <h1 className="mb-1 text-base font-semibold text-foreground">Sign in</h1>
          <p className="mb-5 text-sm text-muted-foreground">
            Enter your credentials to access the platform
          </p>

          <form action={action} className="space-y-4">
            {state.error && (
              <div className="rounded border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {state.error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@pipes.ai"
                className="h-8 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="h-8 text-sm"
              />
            </div>

            <Button
              type="submit"
              className="mt-1 h-8 w-full text-sm"
              disabled={pending}
            >
              {pending ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Need access? Contact your administrator.
        </p>
      </div>
    </div>
  );
}
