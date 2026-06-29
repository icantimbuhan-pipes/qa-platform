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
import { deleteApiConfigAction } from '@/actions/administration.actions';

interface ApiConfigRowActionsProps {
  configId: string;
}

export function ApiConfigRowActions({ configId }: ApiConfigRowActionsProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm('Delete this API configuration? This cannot be undone.')) return;
    startTransition(async () => {
      await deleteApiConfigAction(configId);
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
          <Link href={`/administration/api-configs/${configId}`}>Edit</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
