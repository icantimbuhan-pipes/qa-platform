'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { API_URL } from '@/lib/auth';

async function getToken(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');
  return token;
}

async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getToken();
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });
}

// ─── Users ────────────────────────────────────────────────────────────────────

export type ActionState = { error?: string };

export async function createUserAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body = {
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role'),
  };

  const res = await apiFetch('/v1/users', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(err.message) ? err.message.join(', ') : (err.message ?? 'Failed to create user');
    return { error: msg };
  }

  revalidatePath('/administration/users');
  redirect('/administration/users');
}

export async function updateUserAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body: Record<string, unknown> = {};
  if (formData.get('name')) body['name'] = formData.get('name');
  if (formData.get('email')) body['email'] = formData.get('email');

  const res = await apiFetch(`/v1/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(err.message) ? err.message.join(', ') : (err.message ?? 'Failed to update user');
    return { error: msg };
  }

  revalidatePath('/administration/users');
  redirect('/administration/users');
}

export async function setUserStatusAction(id: string, isActive: boolean): Promise<ActionState> {
  const res = await apiFetch(`/v1/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });

  if (!res.ok) {
    return { error: 'Failed to update user status' };
  }

  revalidatePath('/administration/users');
  return {};
}

// ─── Organization ─────────────────────────────────────────────────────────────

export async function updateOrganizationAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body: Record<string, unknown> = {};
  const name = formData.get('name');
  const website = formData.get('website');
  const logoUrl = formData.get('logoUrl');
  const primaryColor = formData.get('primaryColor');

  if (name) body['name'] = name;
  body['website'] = website || null;
  body['logoUrl'] = logoUrl || null;
  body['primaryColor'] = primaryColor || null;

  const res = await apiFetch(`/v1/organizations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(err.message) ? err.message.join(', ') : (err.message ?? 'Failed to update organization');
    return { error: msg };
  }

  revalidatePath('/administration/settings');
  return {};
}

// ─── API Configurations ───────────────────────────────────────────────────────

export async function createApiConfigAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body = {
    provider: formData.get('provider'),
    environment: formData.get('environment'),
    name: formData.get('name'),
    baseUrl: formData.get('baseUrl'),
    apiKey: formData.get('apiKey'),
    isActive: formData.get('isActive') !== 'false',
  };

  const res = await apiFetch('/v1/api-configurations', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(err.message) ? err.message.join(', ') : (err.message ?? 'Failed to create configuration');
    return { error: msg };
  }

  revalidatePath('/administration/api-configs');
  redirect('/administration/api-configs');
}

export async function updateApiConfigAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body: Record<string, unknown> = {};
  if (formData.get('name')) body['name'] = formData.get('name');
  if (formData.get('baseUrl')) body['baseUrl'] = formData.get('baseUrl');
  if (formData.get('apiKey')) body['apiKey'] = formData.get('apiKey');
  body['isActive'] = formData.get('isActive') !== 'false';

  const res = await apiFetch(`/v1/api-configurations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(err.message) ? err.message.join(', ') : (err.message ?? 'Failed to update configuration');
    return { error: msg };
  }

  revalidatePath('/administration/api-configs');
  redirect('/administration/api-configs');
}

export async function deleteApiConfigAction(id: string): Promise<ActionState> {
  const res = await apiFetch(`/v1/api-configurations/${id}`, { method: 'DELETE' });

  if (!res.ok && res.status !== 204) {
    return { error: 'Failed to delete configuration' };
  }

  revalidatePath('/administration/api-configs');
  return {};
}

// ─── QA Providers ─────────────────────────────────────────────────────────────

export async function createQaProviderAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body = {
    name: formData.get('name'),
    type: formData.get('type'),
    phoneNumber: formData.get('phoneNumber') || null,
    webhookUrl: formData.get('webhookUrl') || null,
    apiConfigurationId: formData.get('apiConfigurationId') || null,
    isActive: formData.get('isActive') !== 'false',
  };

  const res = await apiFetch('/v1/qa-providers', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(err.message)
      ? err.message.join(', ')
      : (err.message ?? 'Failed to create provider');
    return { error: msg };
  }

  revalidatePath('/administration/providers');
  redirect('/administration/providers');
}

export async function updateQaProviderAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body: Record<string, unknown> = {
    isActive: formData.get('isActive') !== 'false',
  };
  if (formData.get('name')) body['name'] = formData.get('name');
  if (formData.get('type')) body['type'] = formData.get('type');
  body['phoneNumber'] = formData.get('phoneNumber') || null;
  body['webhookUrl'] = formData.get('webhookUrl') || null;
  body['apiConfigurationId'] = formData.get('apiConfigurationId') || null;

  const res = await apiFetch(`/v1/qa-providers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(err.message)
      ? err.message.join(', ')
      : (err.message ?? 'Failed to update provider');
    return { error: msg };
  }

  revalidatePath('/administration/providers');
  redirect('/administration/providers');
}

export async function deleteQaProviderAction(id: string): Promise<ActionState> {
  const res = await apiFetch(`/v1/qa-providers/${id}`, { method: 'DELETE' });

  if (!res.ok && res.status !== 204) {
    return { error: 'Failed to delete provider' };
  }

  revalidatePath('/administration/providers');
  return {};
}
