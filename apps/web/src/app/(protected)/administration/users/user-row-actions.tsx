'use client';

import Link from 'next/link';
import { useTransition } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { setUserStatusAction } from '@/actions/administration.actions';

interface UserRowActionsProps {
  userId: string;
  isActive: boolean;
}

export function UserRowActions({ userId, isActive }: UserRowActionsProps) {
  const [isPending, startTransition] = useTransition();

  function handleStatusToggle() {
    startTransition(async () => {
      await setUserStatusAction(userId, !isActive);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6" disabled={isPending}>
          <MoreHorizontal className="h-3.5 w-3.5" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem asChild>
          <Link href={`/administration/users/${userId}`}>Edit</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleStatusToggle}
          className={isActive ? 'text-destructive' : ''}
        >
          {isActive ? 'Deactivate' : 'Reactivate'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
