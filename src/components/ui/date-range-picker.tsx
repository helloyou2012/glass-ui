import { Popover as BasePopover } from '@base-ui/react/popover';
import dayjs from 'dayjs';
import { CalendarRange } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/cn';
import { popupCls } from '../../lib/styles';
import { Calendar, type DateRange } from './calendar';
import { formatDate } from './date-picker';

export interface RangePreset {
  label: string;
  range: () => DateRange;
}
const today = () => dayjs().startOf('day');
const lastDays = (n: number): DateRange => ({
  from: today()
    .subtract(n - 1, 'day')
    .toDate(),
  to: today().toDate(),
});
export const defaultRangePresets: RangePreset[] = [
  { label: '今天', range: () => lastDays(1) },
  { label: '近 7 天', range: () => lastDays(7) },
  { label: '近 30 天', range: () => lastDays(30) },
  { label: '本月', range: () => ({ from: today().startOf('month').toDate(), to: today().toDate() }) },
];

export interface DateRangePickerProps {
  value?: DateRange;
  onValueChange?: (range: DateRange) => void;
  placeholder?: string;
  /** 快捷选项；传 [] 隐藏 */
  presets?: RangePreset[];
  min?: Date;
  max?: Date;
  invalid?: boolean;
  id?: string;
  className?: string;
}

/** 日期区间选择：先点起点再点终点，选满后自动关闭；左侧有快捷选项 */
export function DateRangePicker({
  value,
  onValueChange,
  placeholder = '选择日期范围',
  presets = defaultRangePresets,
  min,
  max,
  invalid,
  id,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>({ from: null, to: null });
  const shown = open ? draft : (value ?? { from: null, to: null });
  const text = value?.from && value?.to ? `${formatDate(value.from)} ~ ${formatDate(value.to)}` : null;

  const commit = (r: DateRange) => {
    onValueChange?.(r);
    setOpen(false);
  };
  return (
    <BasePopover.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setDraft(value ?? { from: null, to: null });
      }}
    >
      <BasePopover.Trigger
        id={id}
        className={cn(
          'focus-ring glass flex h-(--control-md) w-full items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] tabular-nums',
          !text && 'text-muted/70',
          invalid && 'border-danger/60 ring-1 ring-danger/30',
          className,
        )}
      >
        {text ?? placeholder}
        <CalendarRange className="size-3.5 shrink-0 text-muted" />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={6} align="start" className="z-50">
          <BasePopover.Popup className={cn(popupCls, 'flex gap-3 rounded-xl p-3')}>
            {presets.length > 0 && (
              <div className="flex w-24 shrink-0 flex-col gap-0.5 border-r border-line pr-3">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => commit(p.range())}
                    className="focus-ring rounded-md px-2 py-1.5 text-left text-[13px] text-muted hover:bg-hover hover:text-fg"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            <div>
              <Calendar
                mode="range"
                range={shown}
                min={min}
                max={max}
                onRangeChange={(r) => {
                  setDraft(r);
                  if (r.from && r.to) commit(r);
                }}
              />
              <p className="mt-2 text-center text-xs text-muted tabular-nums">
                {draft.from && !draft.to ? `起点 ${formatDate(draft.from)}，请选择终点` : '先选起点，再选终点'}
              </p>
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
