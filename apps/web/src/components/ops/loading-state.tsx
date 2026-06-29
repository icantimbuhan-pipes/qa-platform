import { cn } from '@/lib/utils';

interface LoadingStateProps {
  rows?: number;
  className?: string;
}

export function LoadingState({ rows = 5, className }: LoadingStateProps) {
  return (
    <div className={cn('space-y-px', className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-2.5">
          <div className="h-3 w-12 animate-pulse rounded bg-border font-mono" />
          <div className="h-3 w-48 animate-pulse rounded bg-border" style={{ animationDelay: `${i * 60}ms` }} />
          <div className="h-3 w-20 animate-pulse rounded bg-border" style={{ animationDelay: `${i * 80}ms` }} />
          <div className="ml-auto h-3 w-14 animate-pulse rounded bg-border" />
        </div>
      ))}
    </div>
  );
}
