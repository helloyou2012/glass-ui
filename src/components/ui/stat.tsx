import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface StatProps {
  label?: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  size?: 'md' | 'lg';
  align?: 'left' | 'right';
  className?: string;
}

/** 数值块：大号数字 + 小号单位，用于仪表盘 */
export function Stat({ label, value, unit, size = 'md', align = 'left', className }: StatProps) {
  return (
    <div className={cn(align === 'right' && 'text-right', className)}>
      {label && <div className="text-[13px] text-muted">{label}</div>}
      <div
        className="flex items-baseline gap-1.5"
        style={{ justifyContent: align === 'right' ? 'flex-end' : undefined }}
      >
        <span
          className={cn(
            'font-medium tabular-nums tracking-tight',
            size === 'lg' ? 'text-[34px] leading-tight' : 'text-xl',
          )}
        >
          {value}
        </span>
        {unit && <span className="text-[13px] text-muted">{unit}</span>}
      </div>
    </div>
  );
}
