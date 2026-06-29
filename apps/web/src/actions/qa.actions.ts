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

export type ActionState = { error?: string };

function extractError(err: { message?: string | string[] }, fallback: string): string {
  return Array.isArray(err.message)
    ? err.message.join(', ')
    : (err.message ?? fallback);
}

// ─── Checklists ───────────────────────────────────────────────────────────────

export async function createChecklistAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body = {
    name: formData.get('name'),
    description: formData.get('description') || null,
  };

  const res = await apiFetch('/v1/qa-checklists', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    return { error: extractError(err, 'Failed to create checklist') };
  }

  revalidatePath('/qa/checklists');
  redirect('/qa/checklists');
}

export async function updateChecklistAction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body: Record<string, unknown> = {
    name: formData.get('name'),
    description: formData.get('description') || null,
  };
  const isActiveRaw = formData.get('isActive');
  if (isActiveRaw !== null) body['isActive'] = isActiveRaw === 'true';

  const res = await apiFetch(`/v1/qa-checklists/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    return { error: extractError(err, 'Failed to update checklist') };
  }

  revalidatePath(`/qa/checklists/${id}`);
  redirect(`/qa/checklists/${id}`);
}

export async function deleteChecklistAction(id: string): Promise<ActionState> {
  const res = await apiFetch(`/v1/qa-checklists/${id}`, { method: 'DELETE' });

  if (!res.ok && res.status !== 204) {
    return { error: 'Failed to delete checklist' };
  }

  revalidatePath('/qa/checklists');
  return {};
}

// ─── Sections ─────────────────────────────────────────────────────────────────

export async function addSectionAction(
  checklistId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body = {
    name: formData.get('name'),
    description: formData.get('description') || null,
  };

  const res = await apiFetch(`/v1/qa-checklists/${checklistId}/sections`, {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    return { error: extractError(err, 'Failed to add section') };
  }

  revalidatePath(`/qa/checklists/${checklistId}`);
  redirect(`/qa/checklists/${checklistId}`);
}

export async function updateSectionAction(
  checklistId: string,
  sectionId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body: Record<string, unknown> = {
    name: formData.get('name'),
    description: formData.get('description') || null,
  };

  const res = await apiFetch(`/v1/qa-sections/${sectionId}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    return { error: extractError(err, 'Failed to update section') };
  }

  revalidatePath(`/qa/checklists/${checklistId}`);
  redirect(`/qa/checklists/${checklistId}`);
}

export async function removeSectionAction(
  checklistId: string,
  sectionId: string,
): Promise<ActionState> {
  const res = await apiFetch(`/v1/qa-sections/${sectionId}`, { method: 'DELETE' });

  if (!res.ok && res.status !== 204) {
    return { error: 'Failed to delete section' };
  }

  revalidatePath(`/qa/checklists/${checklistId}`);
  return {};
}

// ─── Items ────────────────────────────────────────────────────────────────────

export async function addItemAction(
  checklistId: string,
  sectionId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body = {
    name: formData.get('name'),
    description: formData.get('description') || null,
    expectedBehavior: formData.get('expectedBehavior') || null,
    callAction: formData.get('callAction') || null,
  };

  const res = await apiFetch(`/v1/qa-sections/${sectionId}/items`, {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    return { error: extractError(err, 'Failed to add item') };
  }

  revalidatePath(`/qa/checklists/${checklistId}`);
  redirect(`/qa/checklists/${checklistId}`);
}

export async function updateItemAction(
  checklistId: string,
  itemId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const body = {
    name: formData.get('name'),
    description: formData.get('description') || null,
    expectedBehavior: formData.get('expectedBehavior') || null,
    callAction: formData.get('callAction') || null,
  };

  const res = await apiFetch(`/v1/qa-items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    return { error: extractError(err, 'Failed to update item') };
  }

  revalidatePath(`/qa/checklists/${checklistId}`);
  redirect(`/qa/checklists/${checklistId}`);
}

export async function removeItemAction(
  checklistId: string,
  itemId: string,
): Promise<ActionState> {
  const res = await apiFetch(`/v1/qa-items/${itemId}`, { method: 'DELETE' });

  if (!res.ok && res.status !== 204) {
    return { error: 'Failed to delete item' };
  }

  revalidatePath(`/qa/checklists/${checklistId}`);
  return {};
}
