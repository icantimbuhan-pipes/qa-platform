import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { ApiConfiguration } from '@qa/types';
import { EditApiConfigForm } from './edit-api-config-form';

type ApiConfigResponse = { data: ApiConfiguration };

export default async function EditApiConfigPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch(`/v1/api-configurations/${id}`, token, { cache: 'no-store' });
  if (res.status === 404) notFound();
  if (!res.ok) redirect('/login');

  const { data: config } = (await res.json()) as ApiConfigResponse;

  return <EditApiConfigForm config={config} />;
}
