'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Organization } from '@qa/types';
import { updateOrganizationAction } from '@/actions/administration.actions';

interface OrgSettingsFormProps {
  org: Organization;
}

export function OrgSettingsForm({ org }: OrgSettingsFormProps) {
  const boundAction = updateOrganizationAction.bind(null, org.id);
  const [state, action, isPending] = useActionState(boundAction, {});

  return (
    <div className="max-w-lg space-y-5">
      <div>
        <h2 className="text-sm font-semibold">Organisation settings</h2>
        <p className="text-xs text-muted-foreground">Update your organisation's profile and branding.</p>
      </div>

      <form action={action} className="space-y-4">
        <div className="rounded border border-border bg-card p-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Organisation name</Label>
            <Input id="name" name="name" defaultValue={org.name} required />
          </div>

          <div className="space-y-1.5">
            <Label>Slug</Label>
            <Input value={org.slug} disabled className="opacity-60" />
            <p className="text-xs text-muted-foreground">Slug cannot be changed.</p>
          </div>
        </div>

        <div className="rounded border border-border bg-card p-4 space-y-4">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Branding</p>

          <div className="space-y-1.5">
            <Label htmlFor="website">Website URL</Label>
            <Input id="website" name="website" type="url" placeholder="https://example.com" defaultValue={org.website ?? ''} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input id="logoUrl" name="logoUrl" type="url" placeholder="https://example.com/logo.png" defaultValue={org.logoUrl ?? ''} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="primaryColor">Primary color</Label>
            <div className="flex items-center gap-2">
              <Input
                id="primaryColor"
                name="primaryColor"
                placeholder="#1E40AF"
                pattern="#[0-9A-Fa-f]{6}"
                defaultValue={org.primaryColor ?? ''}
                className="font-mono"
              />
              {org.primaryColor && (
                <div
                  className="h-8 w-8 rounded border border-border flex-shrink-0"
                  style={{ backgroundColor: org.primaryColor }}
                />
              )}
            </div>
            <p className="text-xs text-muted-foreground">Hex format, e.g. #1E40AF</p>
          </div>
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}
        {!state.error && Object.keys(state).length > 0 && (
          <p className="text-sm text-green-600">Settings saved.</p>
        )}

        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
