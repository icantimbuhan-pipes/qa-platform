import { cn } from '@/lib/utils';

interface MetricPanelProps {
  label: string;
  value: string | number;
  delta?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function MetricPanel({ label, value, delta, trend, className }: MetricPanelProps) {
  return (
    <div
      className={cn(
        'rounded border border-border bg-card px-4 py-3',
        className,
      )}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </p>
      {delta && (
        <p
          className={cn(
            'mt-0.5 text-xs',
            trend === 'up'   && 'text-green-700',
            trend === 'down' && 'text-red-700',
            !trend           && 'text-muted-foreground',
          )}
        >
          {delta}
        </p>
      )}
    </div>
  );
}
