import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { AuditLog } from '@qa/types';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { AuditLogFilters } from './audit-log-filters';

interface AuditLogsPage {
  data: AuditLog[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

type AuditLogResponse = AuditLogsPage;

const ACTION_COLORS: Record<string, string> = {
  USER_LOGIN: 'bg-blue-500/10 text-blue-600',
  USER_CREATED: 'bg-green-500/10 text-green-600',
  USER_UPDATED: 'bg-yellow-500/10 text-yellow-700',
  USER_DEACTIVATED: 'bg-red-500/10 text-red-600',
  USER_REACTIVATED: 'bg-green-500/10 text-green-600',
  ROLE_ASSIGNED: 'bg-purple-500/10 text-purple-600',
  ROLE_REMOVED: 'bg-orange-500/10 text-orange-600',
  ORGANIZATION_UPDATED: 'bg-yellow-500/10 text-yellow-700',
  API_CONFIG_CREATED: 'bg-green-500/10 text-green-600',
  API_CONFIG_UPDATED: 'bg-yellow-500/10 text-yellow-700',
  API_CONFIG_DELETED: 'bg-red-500/10 text-red-600',
};

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; action?: string }>;
}) {
  const { page = '1', action } = await searchParams;
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const params = new URLSearchParams({ page, limit: '25' });
  if (action) params.set('action', action);

  const res = await apiFetch(`/v1/audit-logs?${params.toString()}`, token, {
    cache: 'no-store',
  });
  if (!res.ok) redirect('/login');

  const result = (await res.json()) as AuditLogResponse;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {result.meta.total} event{result.meta.total !== 1 ? 's' : ''}
        </p>
        <AuditLogFilters currentAction={action} />
      </div>

      <div className="rounded border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Action</TableHead>
              <TableHead className="text-xs">Actor</TableHead>
              <TableHead className="text-xs">Resource</TableHead>
              <TableHead className="text-xs">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                  No audit events found.
                </TableCell>
              </TableRow>
            ) : (
              result.data.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${ACTION_COLORS[log.action] ?? 'bg-muted text-muted-foreground'}`}
                    >
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{log.actorEmail}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {log.resourceType ? `${log.resourceType}${log.resourceId ? ` · ${log.resourceId.slice(0, 8)}…` : ''}` : '—'}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {result.meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Page {result.meta.page} of {result.meta.totalPages}</span>
          <div className="flex gap-2">
            {result.meta.page > 1 && (
              <a href={`?page=${result.meta.page - 1}${action ? `&action=${action}` : ''}`} className="text-primary hover:underline">
                Previous
              </a>
            )}
            {result.meta.page < result.meta.totalPages && (
              <a href={`?page=${result.meta.page + 1}${action ? `&action=${action}` : ''}`} className="text-primary hover:underline">
                Next
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
