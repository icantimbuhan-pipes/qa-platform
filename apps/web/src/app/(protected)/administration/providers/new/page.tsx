import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { ApiConfiguration } from '@qa/types';
import { CreateProviderForm } from './create-provider-form';

type ApiConfigsResponse = { data: ApiConfiguration[] };

export default async function NewProviderPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch('/v1/api-configurations', token, { cache: 'no-store' });
  const apiConfigs = res.ok ? ((await res.json()) as ApiConfigsResponse).data : [];

  return <CreateProviderForm apiConfigs={apiConfigs} />;
}
