import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface CircularProgressProps {
  /** 0–100；不传则显示为不确定的旋转状态 */
  value?: number;
  size?: number;
  stroke?: number;
  /** 环中心内容，默认显示百分比 */
  children?: ReactNode;
  label?: string;
  className?: string;
}

export function CircularProgress({
  value,
  size = 56,
  stroke = 5,
  children,
  label = '进度',
  className,
}: CircularProgressProps) {
  const r = (size - stroke) / 2,
    c = 2 * Math.PI * r;
  const indeterminate = value === undefined;
  const v = Math.min(100, Math.max(0, value ?? 25));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : Math.round(v)}
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg aria-hidden="true" width={size} height={size} className={cn('-rotate-90', indeterminate && 'animate-spin')}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-glass-strong" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          className="stroke-primary transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      {(children ?? !indeterminate) && (
        <span className="absolute text-xs font-medium tabular-nums">{children ?? `${Math.round(v)}%`}</span>
      )}
    </div>
  );
}
