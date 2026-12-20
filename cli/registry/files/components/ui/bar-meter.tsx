import { cn } from '../../lib/cn';

export interface BarMeterProps {
  /** 每根柱子的值，0–1 */
  values: number[];
  height?: number;
  className?: string;
}

/** 柱状仪表：每根柱子一格，适合 CPU 核心、风扇转速历史等 */
export function BarMeter({ values, height = 36, className }: BarMeterProps) {
  return (
    <div className={cn('flex items-end gap-[3px]', className)} style={{ height }} role="img">
      {values.map((v, i) => (
        <div key={i} className="flex h-full flex-1 items-end rounded-[3px] bg-fill">
          <div
            className="w-full rounded-[3px] bg-primary transition-[height] duration-300"
            style={{ height: `${Math.max(4, Math.min(1, v) * 100)}%` }}
          />
        </div>
      ))}
    </div>
  );
}
