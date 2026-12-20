import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface Step {
  title: ReactNode;
  description?: ReactNode;
}
/** current 为当前步骤下标（从 0 开始），之前的步骤显示为已完成 */
export function Stepper({ steps, current, className }: { steps: Step[]; current: number; className?: string }) {
  return (
    <ol className={cn('flex w-full', className)}>
      {steps.map((s, i) => {
        const done = i < current,
          active = i === current;
        return (
          <li key={i} className="relative flex-1" aria-current={active ? 'step' : undefined}>
            {i > 0 && (
              <div
                className={cn('absolute left-[-50%] top-3 z-0 h-px w-full', i <= current ? 'bg-primary' : 'bg-line')}
              />
            )}
            <div className="relative z-10 flex flex-col items-center gap-1.5 text-center">
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-full border text-xs font-medium tabular-nums transition-colors',
                  done && 'border-primary bg-primary text-primary-fg',
                  active && 'border-primary bg-[color-mix(in_srgb,var(--primary)_18%,var(--surface))] text-primary',
                  !done && !active && 'border-line bg-surface text-muted',
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <div className={cn('text-[13px]', active ? 'font-medium' : 'text-muted')}>{s.title}</div>
              {s.description && <div className="text-xs text-muted">{s.description}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
