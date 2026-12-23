import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/cn';
import { invalidCls } from '../../lib/styles';

export interface NumberFieldProps {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
}

export function NumberField({ className, invalid, id, onValueChange, ...props }: NumberFieldProps) {
  const step =
    'flex size-(--control-md) items-center justify-center text-muted transition-colors hover:text-fg disabled:opacity-40';
  return (
    <BaseNumberField.Root onValueChange={(v) => onValueChange?.(v)} {...props}>
      <BaseNumberField.Group
        className={cn(
          'glass inline-flex h-(--control-md) items-center overflow-hidden rounded-lg focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40',
          invalid && invalidCls,
          className,
        )}
      >
        <BaseNumberField.Decrement aria-label="减少" className={step}>
          <Minus className="size-3.5" />
        </BaseNumberField.Decrement>
        <BaseNumberField.Input
          id={id}
          className="h-full w-14 bg-transparent text-center text-[13px] tabular-nums outline-none"
        />
        <BaseNumberField.Increment aria-label="增加" className={step}>
          <Plus className="size-3.5" />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}
