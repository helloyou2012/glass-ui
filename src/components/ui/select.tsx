import { Select as BaseSelect } from '@base-ui/react/select';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '../../lib/cn';
import { invalidCls, itemCls, popupCls } from '../../lib/styles';

export interface SelectOption {
  value: string;
  label: string;
}
export interface SelectProps {
  options: SelectOption[];
  placeholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  className?: string;
}

export function Select({
  options,
  placeholder = '请选择',
  invalid,
  className,
  id,
  onValueChange,
  'aria-label': ariaLabel,
  ...props
}: SelectProps) {
  return (
    <BaseSelect.Root items={options} onValueChange={(v) => onValueChange?.(v as string | null)} {...props}>
      <BaseSelect.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={cn(
          'glass flex h-(--control-md) w-full items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] data-[disabled]:opacity-50',
          invalid ? cn(invalidCls, 'focus-ring-danger') : 'focus-ring',
          className,
        )}
      >
        <BaseSelect.Value placeholder={placeholder} />
        <BaseSelect.Icon className="text-muted">
          <ChevronsUpDown className="size-3.5" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50">
          <BaseSelect.Popup className={cn(popupCls, 'min-w-[var(--anchor-width)]')}>
            <BaseSelect.List>
              {options.map((o) => (
                <BaseSelect.Item key={o.value} value={o.value} className={itemCls}>
                  <BaseSelect.ItemText className="flex-1">{o.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator>
                    <Check className="size-3.5 text-primary" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
