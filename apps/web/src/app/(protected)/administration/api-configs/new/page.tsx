'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { createApiConfigAction } from '@/actions/administration.actions';

const PROVIDERS = ['Telgorithm', 'Commio', 'Signalmash', 'HeavyKhomp', 'HeavyFS', 'LiteKhomp', 'LiteFS'] as const;
const ENVIRONMENTS = ['Production', 'Staging', 'Development'] as const;

export default function CreateApiConfigPage() {
  const [state, action, isPending] = useActionState(createApiConfigAction, {});

  return (
    <div className="max-w-lg space-y-5">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
          <Link href="/administration/api-configs">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h2 className="text-sm font-semibold">New API configuration</h2>
      </div>

      <form action={action} className="space-y-4">
        <div className="rounded border border-border bg-card p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="provider">Provider</Label>
              <Select name="provider" required>
                <SelectTrigger id="provider">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="environment">Environment</Label>
              <Select name="environment" required>
                <SelectTrigger id="environment">
                  <SelectValue placeholder="Select environment" />
                </SelectTrigger>
                <SelectContent>
                  {ENVIRONMENTS.map((e) => (
                    <SelectItem key={e} value={e}>{e}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Display name</Label>
            <Input id="name" name="name" placeholder="Production Telgorithm" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="baseUrl">Base URL</Label>
            <Input id="baseUrl" name="baseUrl" type="url" placeholder="https://api.example.com" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apiKey">API key</Label>
            <Input id="apiKey" name="apiKey" type="password" placeholder="Enter API key" minLength={4} required />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="isActive">Active</Label>
            <Switch id="isActive" name="isActive" defaultChecked value="true" />
          </div>
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/administration/api-configs">Cancel</Link>
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? 'Creating…' : 'Create configuration'}
          </Button>
        </div>
      </form>
    </div>
  );
}
