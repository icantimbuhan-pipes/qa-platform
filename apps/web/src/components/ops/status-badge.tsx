import { cn } from '@/lib/utils';

export type RunStatus = 'passed' | 'failed' | 'running' | 'scheduled' | 'skipped';

const STATUS_CONFIG: Record<RunStatus, { label: string; dot: string; text: string }> = {
  passed:    { label: 'Passed',    dot: 'bg-green-700',  text: 'text-green-800' },
  failed:    { label: 'Failed',    dot: 'bg-red-700',    text: 'text-red-800'   },
  running:   { label: 'Running',   dot: 'bg-teal-600',   text: 'text-teal-700'  },
  scheduled: { label: 'Scheduled', dot: 'bg-amber-600',  text: 'text-amber-800' },
  skipped:   { label: 'Skipped',   dot: 'bg-gray-400',   text: 'text-gray-500'  },
};

interface StatusBadgeProps {
  status: RunStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span
        className={cn('h-1.5 w-1.5 rounded-full', config.dot)}
        aria-hidden="true"
      />
      <span className={cn('text-xs font-medium', config.text)}>{config.label}</span>
    </span>
  );
}
