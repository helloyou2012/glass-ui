import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface TimelineItem {
  title: ReactNode;
  time?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  tone?: 'default' | 'primary' | 'success' | 'danger';
}
const tones = {
  default: 'text-muted',
  primary: 'text-primary',
  success: 'text-success',
  danger: 'text-danger',
} as const;

export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cn('flex flex-col', className)}>
      {items.map((it, i) => (
        <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
          {i < items.length - 1 && <div className="absolute bottom-0 left-3 top-7 w-px bg-line" />}
          <span
            className={cn(
              'glass relative flex size-6 shrink-0 items-center justify-center rounded-full [&>svg]:size-3.5',
              tones[it.tone ?? 'default'],
            )}
          >
            {it.icon ?? <i className="size-1.5 rounded-full bg-current" />}
          </span>
          <div className="min-w-0 pt-0.5">
            <div className="flex items-baseline gap-2 text-[13px]">
              <span className="font-medium">{it.title}</span>
              {it.time && <span className="text-xs text-muted">{it.time}</span>}
            </div>
            {it.description && <p className="mt-0.5 text-[13px] text-muted">{it.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
