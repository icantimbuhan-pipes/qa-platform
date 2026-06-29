'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const ACTIONS = [
  'USER_LOGIN', 'USER_CREATED', 'USER_UPDATED', 'USER_DEACTIVATED', 'USER_REACTIVATED',
  'ROLE_ASSIGNED', 'ROLE_REMOVED', 'ORGANIZATION_UPDATED',
  'API_CONFIG_CREATED', 'API_CONFIG_UPDATED', 'API_CONFIG_DELETED',
] as const;

interface AuditLogFiltersProps {
  currentAction?: string;
}

export function AuditLogFilters({ currentAction }: AuditLogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleActionChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', '1');
    if (value === 'all') {
      params.delete('action');
    } else {
      params.set('action', value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={currentAction ?? 'all'} onValueChange={handleActionChange}>
      <SelectTrigger className="h-7 w-[200px] text-xs">
        <SelectValue placeholder="Filter by action" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all" className="text-xs">All actions</SelectItem>
        {ACTIONS.map((a) => (
          <SelectItem key={a} value={a} className="text-xs">{a}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
