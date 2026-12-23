import dayjs, { type Dayjs } from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

interface CalendarBaseProps {
  min?: Date;
  max?: Date;
  className?: string;
}

export interface SingleCalendarProps extends CalendarBaseProps {
  mode?: 'single';
  value?: Date | null;
  onValueChange?: (date: Date) => void;
}

export interface RangeCalendarProps extends CalendarBaseProps {
  mode: 'range';
  range?: DateRange;
  onRangeChange?: (range: DateRange) => void;
}

export type CalendarProps = SingleCalendarProps | RangeCalendarProps;

/** 区间点选规则：没有起点或已选满时重新开始；点在起点之前则两端互换 */
export function selectRange(range: DateRange, date: Date): DateRange {
  const day = dayjs(date).startOf('day').toDate();
  if (!range.from || range.to) return { from: day, to: null };
  return dayjs(day).isBefore(range.from, 'day') ? { from: day, to: range.from } : { from: range.from, to: day };
}

const toDay = (d?: Date | Dayjs | null) => dayjs(d ?? undefined);
const startOfDay = (d?: Date | Dayjs | null) => toDay(d).startOf('day');
const WEEK = ['一', '二', '三', '四', '五', '六', '日'];

/** 月历，周一为每周第一天；mode="range" 时选区间，悬停或键盘移动会预览终点；方向键逐日移动，PageUp / PageDown 切月（Shift 切年），Home / End 跳到本周首尾 */
export function Calendar(props: CalendarProps) {
  const { min, max, className } = props;
  const range = props.mode === 'range' ? (props.range ?? { from: null, to: null }) : null;
  const value = props.mode === 'range' ? range?.from : props.value;
  const [view, setView] = useState(() => toDay(value).startOf('month'));
  const [focus, setFocus] = useState(() => startOfDay(value));
  const [hover, setHover] = useState<Date | null>(null);
  const dayRefs = useRef(new Map<number, HTMLButtonElement>());
  const pendingFocus = useRef<number | null>(null);

  // 键盘移动后把焦点落到新日期上（可能需要先切换月份再渲染）
  useEffect(() => {
    if (pendingFocus.current === null) return;
    const el = dayRefs.current.get(pendingFocus.current);
    if (el) {
      pendingFocus.current = null;
      el.focus();
    }
  });

  const offset = (view.day() + 6) % 7;
  const days = Array.from({ length: 42 }, (_, i) => view.startOf('month').subtract(offset, 'day').add(i, 'day'));
  const today = startOfDay();
  const minDay = min ? startOfDay(min) : null;
  const maxDay = max ? startOfDay(max) : null;
  const nav =
    'focus-ring flex size-(--control-sm) items-center justify-center rounded-md text-muted hover:bg-hover hover:text-fg';

  const isDisabled = (d: Dayjs) => (!!minDay && d.isBefore(minDay)) || (!!maxDay && d.isAfter(maxDay));

  // 区间两端（含预览中的终点），按时间先后排好
  const end = range ? (range.to ?? (range.from ? hover : null)) : null;
  const ends = range?.from ? [startOfDay(range.from), startOfDay(end ?? range.from)] : [];
  const [lo, hi] = ends.sort((x, y) => x.valueOf() - y.valueOf());

  const shiftView = (n: number) => {
    setView((v) => v.add(n, 'month'));
    setFocus((f) => f.add(n, 'month'));
  };

  const focusDay = (next: Dayjs) => {
    const d = next.startOf('day');
    if (isDisabled(d)) return;
    pendingFocus.current = d.valueOf();
    setFocus(d);
    setHover(d.toDate());
    if (!d.isSame(view, 'month')) setView(d.startOf('month'));
  };

  const onDayKey = (e: KeyboardEvent<HTMLButtonElement>, d: Dayjs) => {
    const dow = (d.day() + 6) % 7;
    let next: Dayjs;
    switch (e.key) {
      case 'ArrowLeft':
        next = d.subtract(1, 'day');
        break;
      case 'ArrowRight':
        next = d.add(1, 'day');
        break;
      case 'ArrowUp':
        next = d.subtract(7, 'day');
        break;
      case 'ArrowDown':
        next = d.add(7, 'day');
        break;
      case 'Home':
        next = d.subtract(dow, 'day');
        break;
      case 'End':
        next = d.add(6 - dow, 'day');
        break;
      case 'PageUp':
        next = d.add(e.shiftKey ? -12 : -1, 'month');
        break;
      case 'PageDown':
        next = d.add(e.shiftKey ? 12 : 1, 'month');
        break;
      default:
        return;
    }
    e.preventDefault();
    focusDay(next);
  };

  // 当 focus 不在当前 42 格里（或被禁用）时，把 Tab 入口让给第一个可选日期
  const focusVisible = days.some((d) => d.isSame(focus, 'day') && !isDisabled(d));
  const fallback = days.find((d) => !isDisabled(d));

  return (
    <div className={cn('w-[252px] select-none', className)}>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className={nav} onClick={() => shiftView(-1)} aria-label="上个月">
          <ChevronLeft className="size-4" />
        </button>
        <div className="text-[13px] font-medium tabular-nums" aria-live="polite">
          {view.format('YYYY 年 M 月')}
        </div>
        <button type="button" className={nav} onClick={() => shiftView(1)} aria-label="下个月">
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
      {/* biome-ignore lint/a11y/noStaticElementInteractions: hover-only range preview; date buttons already support keyboard navigation */}
      <div role="presentation" className="grid grid-cols-7 gap-y-0.5" onMouseLeave={() => setHover(null)}>
        {days.map((d) => {
          const out = !d.isSame(view, 'month');
          const disabled = isDisabled(d);
          const sel = range ? !!lo && (d.isSame(lo, 'day') || d.isSame(hi, 'day')) : !!value && d.isSame(value, 'day');
          const inside = !!lo && !!hi && d.isAfter(lo, 'day') && d.isBefore(hi, 'day');
          const tabbable =
            (d.isSame(focus, 'day') && !disabled) || (!focusVisible && !!fallback && d.isSame(fallback, 'day'));
          const key = d.valueOf();
          return (
            <button
              key={key}
              ref={(el) => {
                if (el) dayRefs.current.set(key, el);
                else dayRefs.current.delete(key);
              }}
              type="button"
              disabled={disabled}
              tabIndex={tabbable ? 0 : -1}
              aria-pressed={sel}
              aria-label={d.format('YYYY年M月D日')}
              onFocus={() => {
                if (!d.isSame(focus, 'day')) setFocus(d);
              }}
              onMouseEnter={() => setHover(d.toDate())}
              data-in-range={inside || undefined}
              onKeyDown={(e) => onDayKey(e, d)}
              onClick={() => {
                if (props.mode === 'range') props.onRangeChange?.(selectRange(range as DateRange, d.toDate()));
                else props.onValueChange?.(d.toDate());
                setFocus(d);
                if (out) setView(d.startOf('month'));
              }}
              className={cn(
                'focus-ring mx-auto flex size-8 items-center justify-center rounded-lg text-[13px] tabular-nums transition-colors disabled:pointer-events-none disabled:opacity-30',
                out && 'text-muted/50',
                !sel && 'hover:bg-hover dark:hover:bg-glass-strong',
                d.isSame(today, 'day') && !sel && 'border border-primary/60 text-primary',
                inside && 'bg-active',
                sel && 'bg-solid font-medium text-primary-fg',
              )}
            >
              {d.date()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
