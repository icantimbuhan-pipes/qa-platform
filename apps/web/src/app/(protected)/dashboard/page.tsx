import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { AuthUser } from '@qa/types';
import { AppShell } from '@/components/shell/app-shell';
import { PageHeader } from '@/components/ops/page-header';
import { MetricPanel } from '@/components/ops/metric-panel';
import { EmptyState } from '@/components/ops/empty-state';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type MeResponse = { data: AuthUser };

const METRICS = [
  { label: 'Total Runs',    value: '—', delta: undefined, trend: undefined },
  { label: 'Pass Rate',     value: '—', delta: undefined, trend: undefined },
  { label: 'Failures',      value: '—', delta: undefined, trend: undefined },
  { label: 'Avg Duration',  value: '—', delta: undefined, trend: undefined },
] as const;

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch('/v1/auth/me', token, { cache: 'no-store' });
  if (!res.ok) redirect('/login');

  const { data: user } = (await res.json()) as MeResponse;

  return (
    <AppShell userEmail={user.email} userRole={user.role}>
      <div className="space-y-5">
        <PageHeader
          title="Overview"
          description="All projects · Pipes.ai"
          actions={
            <Button size="sm" className="h-7 text-xs">
              New Run
            </Button>
          }
        />

        {/* Metric panels */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {METRICS.map((m) => (
            <MetricPanel
              key={m.label}
              label={m.label}
              value={m.value}
            />
          ))}
        </div>

        {/* Recent runs table */}
        <div className="rounded border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <span className="text-sm font-medium text-foreground">Recent Test Runs</span>
            <Button variant="ghost" size="sm" className="h-6 text-xs text-primary hover:text-primary">
              View all
            </Button>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px] font-mono text-xs">Run</TableHead>
                <TableHead className="text-xs">Suite</TableHead>
                <TableHead className="text-xs">Environment</TableHead>
                <TableHead className="text-xs">Duration</TableHead>
                <TableHead className="text-xs">Status</TableHead>
                <TableHead className="text-xs">Triggered by</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState
                    title="No test runs yet"
                    description="Create your first run to start monitoring quality."
                    action={
                      <Button size="sm" className="h-7 text-xs">
                        Create run
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </AppShell>
  );
}
