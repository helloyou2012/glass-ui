import { Popover as BasePopover } from '@base-ui/react/popover';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/cn';
import { invalidCls, popupCls } from '../../lib/styles';
import { Calendar } from './calendar';

export interface DatePickerProps {
  value?: Date | null;
  onValueChange?: (date: Date) => void;
  placeholder?: string;
  min?: Date;
  max?: Date;
  invalid?: boolean;
  id?: string;
  className?: string;
}

export const formatDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function DatePicker({
  value,
  onValueChange,
  placeholder = '选择日期',
  min,
  max,
  invalid,
  id,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger
        id={id}
        className={cn(
          'glass flex h-8 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-[13px]',
          !value && 'text-muted/70',
          invalid ? cn(invalidCls, 'focus-ring-danger') : 'focus-ring',
          className,
        )}
      >
        {value ? formatDate(value) : placeholder}
        <CalendarDays className="size-3.5 text-muted" />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={6} align="start" className="z-50">
          <BasePopover.Popup className={cn(popupCls, 'rounded-xl p-3')}>
            <Calendar
              value={value}
              min={min}
              max={max}
              onValueChange={(d) => {
                onValueChange?.(d);
                setOpen(false);
              }}
            />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
