import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { AuthUser, Organization } from '@qa/types';
import { OrgSettingsForm } from './org-settings-form';

type MeResponse = { data: AuthUser };
type OrgResponse = { data: Organization };

export default async function OrgSettingsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const meRes = await apiFetch('/v1/auth/me', token, { cache: 'no-store' });
  if (!meRes.ok) redirect('/login');
  const { data: me } = (await meRes.json()) as MeResponse;

  const orgRes = await apiFetch(`/v1/organizations/${me.organizationId}`, token, {
    cache: 'no-store',
  });
  if (!orgRes.ok) redirect('/login');
  const { data: org } = (await orgRes.json()) as OrgResponse;

  return <OrgSettingsForm org={org} />;
}
