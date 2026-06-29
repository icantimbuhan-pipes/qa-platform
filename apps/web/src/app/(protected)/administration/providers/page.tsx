import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { QaProvider } from '@qa/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ProviderRowActions } from './provider-row-actions';

type ProvidersResponse = { data: QaProvider[] };

const TYPE_LABELS: Record<string, string> = {
  VoipCall: 'VoIP Call',
  Sms: 'SMS',
  Webhook: 'Webhook',
  Manual: 'Manual',
};

function endpoint(provider: QaProvider): string {
  if (provider.phoneNumber) return provider.phoneNumber;
  if (provider.webhookUrl) return provider.webhookUrl;
  return '—';
}

export default async function ProvidersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch('/v1/qa-providers', token, { cache: 'no-store' });
  if (!res.ok) redirect('/login');

  const { data: providers } = (await res.json()) as ProvidersResponse;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {providers.length} provider{providers.length !== 1 ? 's' : ''}
        </p>
        <Button asChild size="sm" className="h-7 text-xs">
          <Link href="/administration/providers/new">Add provider</Link>
        </Button>
      </div>

      <div className="rounded border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Name</TableHead>
              <TableHead className="text-xs">Type</TableHead>
              <TableHead className="text-xs">Endpoint</TableHead>
              <TableHead className="text-xs">API Config</TableHead>
              <TableHead className="text-xs">Status</TableHead>
              <TableHead className="w-[40px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {providers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-sm text-muted-foreground"
                >
                  No providers yet.
                </TableCell>
              </TableRow>
            ) : (
              providers.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="text-sm font-medium">{p.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {TYPE_LABELS[p.type] ?? p.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate font-mono text-xs text-muted-foreground">
                    {endpoint(p)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {p.apiConfigurationId ? 'Linked' : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={p.isActive ? 'default' : 'secondary'}
                      className={`text-xs ${p.isActive ? 'bg-green-500/10 text-green-600' : ''}`}
                    >
                      {p.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <ProviderRowActions providerId={p.id} />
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
