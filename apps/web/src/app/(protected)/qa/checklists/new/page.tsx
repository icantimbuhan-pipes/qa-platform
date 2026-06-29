'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createChecklistAction } from '@/actions/qa.actions';

export default function NewChecklistPage() {
  const [state, action, isPending] = useActionState(createChecklistAction, {});

  return (
    <div className="max-w-lg space-y-5">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
          <Link href="/qa/checklists">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h2 className="text-sm font-semibold">New checklist</h2>
      </div>

      <form action={action} className="space-y-4">
        <div className="rounded border border-border bg-card p-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Daily VoIP QA" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">
              Description{' '}
              <span className="text-xs text-muted-foreground">(optional)</span>
            </Label>
            <textarea
              id="description"
              name="description"
              rows={2}
              placeholder="Describe this checklist…"
              className="w-full rounded border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/qa/checklists">Cancel</Link>
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? 'Creating…' : 'Create checklist'}
          </Button>
        </div>
      </form>
    </div>
  );
}
