'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import type { User } from '@qa/types';
import { updateUserAction, setUserStatusAction } from '@/actions/administration.actions';
import { useTransition } from 'react';

interface EditUserFormProps {
  user: User;
}

export function EditUserForm({ user }: EditUserFormProps) {
  const boundAction = updateUserAction.bind(null, user.id);
  const [state, action, isPending] = useActionState(boundAction, {});
  const [statusPending, startStatusTransition] = useTransition();

  function handleStatusToggle() {
    startStatusTransition(async () => {
      await setUserStatusAction(user.id, !user.isActive);
    });
  }

  return (
    <div className="max-w-lg space-y-5">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
          <Link href="/administration/users">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h2 className="text-sm font-semibold">Edit user</h2>
      </div>

      <form action={action} className="space-y-4">
        <div className="rounded border border-border bg-card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">ID</p>
              <p className="font-mono text-xs text-foreground">{user.id}</p>
            </div>
            <Badge variant={user.isActive ? 'default' : 'secondary'} className={`text-xs ${user.isActive ? 'bg-green-500/10 text-green-600' : ''}`}>
              {user.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" defaultValue={user.name} required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={user.email} required />
          </div>

          <div className="space-y-1.5">
            <Label>Role</Label>
            <p className="text-sm text-foreground">{user.role}</p>
            <p className="text-xs text-muted-foreground">Use the API to change roles.</p>
          </div>
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/administration/users">Cancel</Link>
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>

      <div className="rounded border border-destructive/30 bg-destructive/5 p-4 space-y-2">
        <p className="text-sm font-medium text-foreground">Danger zone</p>
        <p className="text-xs text-muted-foreground">
          {user.isActive
            ? 'Deactivating prevents this user from logging in.'
            : 'Reactivating restores this user\'s access.'}
        </p>
        <Button
          variant="outline"
          size="sm"
          className={`h-7 text-xs ${user.isActive ? 'border-destructive text-destructive hover:bg-destructive/5' : ''}`}
          onClick={handleStatusToggle}
          disabled={statusPending}
        >
          {statusPending ? 'Updating…' : user.isActive ? 'Deactivate user' : 'Reactivate user'}
        </Button>
      </div>
    </div>
  );
}
