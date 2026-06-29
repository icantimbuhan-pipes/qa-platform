import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { QaProvider, ApiConfiguration } from '@qa/types';
import { EditProviderForm } from './edit-provider-form';

type ProviderResponse = { data: QaProvider };
type ApiConfigsResponse = { data: ApiConfiguration[] };

export default async function EditProviderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const [providerRes, configsRes] = await Promise.all([
    apiFetch(`/v1/qa-providers/${id}`, token, { cache: 'no-store' }),
    apiFetch('/v1/api-configurations', token, { cache: 'no-store' }),
  ]);

  if (providerRes.status === 404) notFound();
  if (!providerRes.ok) redirect('/login');

  const { data: provider } = (await providerRes.json()) as ProviderResponse;
  const apiConfigs = configsRes.ok ? ((await configsRes.json()) as ApiConfigsResponse).data : [];

  return <EditProviderForm provider={provider} apiConfigs={apiConfigs} />;
}
