import { Popover as BasePopover } from '@base-ui/react/popover';
import { Clock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { popupCls } from '../../lib/styles';

export interface TimePickerProps {
  /** "HH:mm"（24 小时制） */
  value?: string | null;
  onValueChange?: (value: string) => void;
  /** 分钟的间隔，默认 5 */
  minuteStep?: number;
  placeholder?: string;
  invalid?: boolean;
  id?: string;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

function Column({
  label,
  items,
  selected,
  onPick,
}: {
  label: string;
  items: number[];
  selected: number | null;
  onPick: (n: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'center' });
  }, []);
  return (
    <div ref={ref} role="listbox" aria-label={label} className="h-48 w-14 overflow-y-auto py-1 [scrollbar-width:none]">
      {items.map((n) => (
        <button
          key={n}
          type="button"
          role="option"
          aria-selected={selected === n}
          onClick={() => onPick(n)}
          className={cn(
            'focus-ring mx-auto flex h-8 w-11 items-center justify-center rounded-md text-[13px] tabular-nums hover:bg-hover',
            selected === n && 'bg-solid font-medium text-primary-fg hover:bg-solid',
          )}
        >
          {pad(n)}
        </button>
      ))}
    </div>
  );
}

/** 时间选择：左列选小时、右列选分钟，选完分钟后关闭 */
export function TimePicker({
  value,
  onValueChange,
  minuteStep = 5,
  placeholder = '选择时间',
  invalid,
  id,
  className,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const m = value?.match(/^(\d{2}):(\d{2})$/);
  const hour = m ? +m[1] : null,
    minute = m ? +m[2] : null;
  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep);

  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger
        id={id}
        className={cn(
          'focus-ring glass flex h-(--control-md) w-full items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] tabular-nums',
          !m && 'text-muted/70',
          invalid && 'border-danger/60 ring-1 ring-danger/30',
          className,
        )}
      >
        {value && m ? value : placeholder}
        <Clock className="size-3.5 text-muted" />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={6} align="start" className="z-50">
          <BasePopover.Popup className={cn(popupCls, 'flex divide-x divide-line rounded-xl p-1')}>
            <Column
              label="小时"
              items={Array.from({ length: 24 }, (_, i) => i)}
              selected={hour}
              onPick={(h) => onValueChange?.(`${pad(h)}:${pad(minute ?? 0)}`)}
            />
            <Column
              label="分钟"
              items={minutes}
              selected={minute}
              onPick={(mm) => {
                onValueChange?.(`${pad(hour ?? 0)}:${pad(mm)}`);
                setOpen(false);
              }}
            />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
