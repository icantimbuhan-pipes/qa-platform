import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { User } from '@qa/types';
import { EditUserForm } from './edit-user-form';

type UserResponse = { data: User };

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch(`/v1/users/${id}`, token, { cache: 'no-store' });
  if (res.status === 404) notFound();
  if (!res.ok) redirect('/login');

  const { data: user } = (await res.json()) as UserResponse;

  return <EditUserForm user={user} />;
}
