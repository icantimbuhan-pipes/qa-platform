import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/auth';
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
import type { QaChecklistSummary } from '@qa/types';
import { ChecklistRowActions } from './checklist-row-actions';

type ChecklistsResponse = { data: QaChecklistSummary[] };

export default async function ChecklistsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch('/v1/qa-checklists', token, { cache: 'no-store' });
  if (!res.ok) redirect('/login');

  const { data: checklists } = (await res.json()) as ChecklistsResponse;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold">Checklists</h1>
          <p className="text-xs text-muted-foreground">Manage Daily QA checklists</p>
        </div>
        <Button size="sm" asChild>
          <Link href="/qa/checklists/new">New checklist</Link>
        </Button>
      </div>

      <div className="rounded border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Sections</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {checklists.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">
                  No checklists yet
                </TableCell>
              </TableRow>
            )}
            {checklists.map((cl) => (
              <TableRow key={cl.id}>
                <TableCell>
                  <Link
                    href={`/qa/checklists/${cl.id}`}
                    className="font-medium hover:underline"
                  >
                    {cl.name}
                  </Link>
                  {cl.description && (
                    <p className="text-xs text-muted-foreground truncate max-w-[320px]">
                      {cl.description}
                    </p>
                  )}
                </TableCell>
                <TableCell className="tabular-nums">{cl.sectionCount}</TableCell>
                <TableCell className="tabular-nums">{cl.itemCount}</TableCell>
                <TableCell>
                  <Badge variant={cl.isActive ? 'default' : 'secondary'}>
                    {cl.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <ChecklistRowActions id={cl.id} name={cl.name} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
