import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { QaChecklistDetail } from '@qa/types';
import { ChecklistDetail } from './checklist-detail';

type ChecklistResponse = { data: QaChecklistDetail };

export default async function ChecklistDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch(`/v1/qa-checklists/${id}`, token, { cache: 'no-store' });

  if (res.status === 404) notFound();
  if (!res.ok) redirect('/login');

  const { data: checklist } = (await res.json()) as ChecklistResponse;

  return <ChecklistDetail checklist={checklist} />;
}
