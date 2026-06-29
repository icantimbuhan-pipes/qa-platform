'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { ApiConfiguration } from '@qa/types';
import { updateApiConfigAction } from '@/actions/administration.actions';

interface EditApiConfigFormProps {
  config: ApiConfiguration;
}

export function EditApiConfigForm({ config }: EditApiConfigFormProps) {
  const boundAction = updateApiConfigAction.bind(null, config.id);
  const [state, action, isPending] = useActionState(boundAction, {});

  return (
    <div className="max-w-lg space-y-5">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
          <Link href="/administration/api-configs">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h2 className="text-sm font-semibold">Edit API configuration</h2>
      </div>

      <form action={action} className="space-y-4">
        <div className="rounded border border-border bg-card p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">{config.provider}</Badge>
            <Badge variant="outline" className="text-xs">{config.environment}</Badge>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Display name</Label>
            <Input id="name" name="name" defaultValue={config.name} required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="baseUrl">Base URL</Label>
            <Input id="baseUrl" name="baseUrl" type="url" defaultValue={config.baseUrl} required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apiKey">API key</Label>
            <Input
              id="apiKey"
              name="apiKey"
              type="password"
              placeholder={`Current: ${config.apiKeyPreview} — leave blank to keep`}
              minLength={4}
            />
            <p className="text-xs text-muted-foreground">Leave blank to keep the existing key.</p>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="isActive">Active</Label>
            <Switch
              id="isActive"
              name="isActive"
              defaultChecked={config.isActive}
              value="true"
            />
          </div>
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/administration/api-configs">Cancel</Link>
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
