import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/cn';

export interface CalendarProps {
  value?: Date | null;
  onValueChange?: (date: Date) => void;
  min?: Date;
  max?: Date;
  className?: string;
}

const same = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const WEEK = ['一', '二', '三', '四', '五', '六', '日'];

/** 月历，周一为每周第一天 */
export function Calendar({ value, onValueChange, min, max, className }: CalendarProps) {
  const [view, setView] = useState(() => {
    const d = value ?? new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const offset = (view.getDay() + 6) % 7;
  const days = Array.from({ length: 42 }, (_, i) => new Date(view.getFullYear(), view.getMonth(), 1 - offset + i));
  const today = new Date();
  const nav = 'focus-ring flex size-7 items-center justify-center rounded-md text-muted hover:bg-hover hover:text-fg';
  const shift = (n: number) => setView(new Date(view.getFullYear(), view.getMonth() + n, 1));

  return (
    <div className={cn('w-[252px] select-none', className)}>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className={nav} onClick={() => shift(-1)} aria-label="上个月">
          <ChevronLeft className="size-4" />
        </button>
        <div className="text-[13px] font-medium tabular-nums">
          {view.getFullYear()} 年 {view.getMonth() + 1} 月
        </div>
        <button type="button" className={nav} onClick={() => shift(1)} aria-label="下个月">
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs text-muted">
        {WEEK.map((w) => (
          <div key={w} className="flex h-7 items-center justify-center">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {days.map((d) => {
          const out = d.getMonth() !== view.getMonth();
          const disabled = (min && day0(d) < day0(min)) || (max && day0(d) > day0(max));
          const sel = value && same(d, value);
          return (
            <button
              key={d.getTime()}
              type="button"
              disabled={!!disabled}
              aria-pressed={!!sel}
              aria-label={`${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`}
              onClick={() => {
                onValueChange?.(d);
                if (out) setView(new Date(d.getFullYear(), d.getMonth(), 1));
              }}
              className={cn(
                'focus-ring mx-auto flex size-8 items-center justify-center rounded-lg text-[13px] tabular-nums transition-colors disabled:pointer-events-none disabled:opacity-30',
                out && 'text-muted/50',
                !sel && 'hover:bg-hover dark:hover:bg-glass-strong',
                same(d, today) && !sel && 'border border-primary/60 text-primary',
                sel && 'bg-solid font-medium text-primary-fg',
              )}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
