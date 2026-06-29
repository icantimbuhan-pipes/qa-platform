import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { ApiConfiguration } from '@qa/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { ApiConfigRowActions } from './api-config-row-actions';

type ApiConfigsResponse = { data: ApiConfiguration[] };

export default async function ApiConfigsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch('/v1/api-configurations', token, { cache: 'no-store' });
  if (!res.ok) redirect('/login');

  const { data: configs } = (await res.json()) as ApiConfigsResponse;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{configs.length} configuration{configs.length !== 1 ? 's' : ''}</p>
        <Button asChild size="sm" className="h-7 text-xs">
          <Link href="/administration/api-configs/new">Add configuration</Link>
        </Button>
      </div>

      <div className="rounded border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Name</TableHead>
              <TableHead className="text-xs">Provider</TableHead>
              <TableHead className="text-xs">Environment</TableHead>
              <TableHead className="text-xs">Base URL</TableHead>
              <TableHead className="text-xs">API Key</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="w-[40px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {configs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                  No configurations yet.
                </TableCell>
              </TableRow>
            ) : (
              configs.map((cfg) => (
                <TableRow key={cfg.id}>
                  <TableCell className="text-sm font-medium">{cfg.name}</TableCell>
                  <TableCell className="text-sm">{cfg.provider}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{cfg.environment}</Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                    {cfg.baseUrl}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {cfg.apiKeyPreview}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={cfg.isActive ? 'default' : 'secondary'}
                      className={`text-xs ${cfg.isActive ? 'bg-green-500/10 text-green-600' : ''}`}
                    >
                      {cfg.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <ApiConfigRowActions configId={cfg.id} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
