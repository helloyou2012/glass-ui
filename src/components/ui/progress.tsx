import { Progress as BaseProgress } from '@base-ui/react/progress';
import type { ReactNode } from 'react';

export interface ProgressProps {
  value: number;
  label?: ReactNode;
  /** 0–100，在轨道上显示一条目标刻度线 */
  marker?: number;
}

export function Progress({ value, label, marker }: ProgressProps) {
  return (
    <BaseProgress.Root value={value} className="w-full">
      {(label || true) && (
        <div className="mb-1.5 flex justify-between text-xs text-muted">
          <span>{label}</span>
          <BaseProgress.Value />
        </div>
      )}
      <BaseProgress.Track className="relative h-1.5 rounded-full bg-fill">
        <BaseProgress.Indicator className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out" />
        {marker !== undefined && (
          <span className="absolute -top-1 h-3.5 w-0.5 rounded-full bg-fg" style={{ left: `${marker}%` }} />
        )}
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
