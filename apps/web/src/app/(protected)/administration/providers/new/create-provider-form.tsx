'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { ApiConfiguration } from '@qa/types';
import { createQaProviderAction } from '@/actions/administration.actions';

const PROVIDER_TYPES = ['VoipCall', 'Sms', 'Webhook', 'Manual'] as const;
const TYPE_LABELS: Record<string, string> = {
  VoipCall: 'VoIP Call',
  Sms: 'SMS',
  Webhook: 'Webhook',
  Manual: 'Manual',
};

interface CreateProviderFormProps {
  apiConfigs: ApiConfiguration[];
}

export function CreateProviderForm({ apiConfigs }: CreateProviderFormProps) {
  const [state, action, isPending] = useActionState(createQaProviderAction, {});

  return (
    <div className="max-w-lg space-y-5">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
          <Link href="/administration/providers">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h2 className="text-sm font-semibold">New QA provider</h2>
      </div>

      <form action={action} className="space-y-4">
        <div className="rounded border border-border bg-card p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Heavy Khomp" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="type">Type</Label>
              <Select name="type" required>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDER_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phoneNumber">
              Phone number{' '}
              <span className="text-xs text-muted-foreground">(VoIP)</span>
            </Label>
            <Input id="phoneNumber" name="phoneNumber" placeholder="+15550100" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="webhookUrl">
              Webhook URL{' '}
              <span className="text-xs text-muted-foreground">(SMS / Webhook)</span>
            </Label>
            <Input
              id="webhookUrl"
              name="webhookUrl"
              type="url"
              placeholder="https://api.example.com/trigger"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apiConfigurationId">
              API configuration{' '}
              <span className="text-xs text-muted-foreground">(optional)</span>
            </Label>
            <Select name="apiConfigurationId">
              <SelectTrigger id="apiConfigurationId">
                <SelectValue placeholder="None" />
              </SelectTrigger>
              <SelectContent>
                {apiConfigs.map((cfg) => (
                  <SelectItem key={cfg.id} value={cfg.id}>
                    {cfg.name}{' '}
                    <span className="text-muted-foreground">
                      ({cfg.provider} / {cfg.environment})
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="isActive">Active</Label>
            <Switch id="isActive" name="isActive" defaultChecked value="true" />
          </div>
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/administration/providers">Cancel</Link>
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? 'Creating…' : 'Create provider'}
          </Button>
        </div>
      </form>
    </div>
  );
}
