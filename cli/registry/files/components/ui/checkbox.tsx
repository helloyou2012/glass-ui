import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { cn } from '../../lib/cn';

export interface CheckboxProps extends Omit<ComponentProps<typeof BaseCheckbox.Root>, 'render' | 'children'> {
  label?: ReactNode;
}

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className="inline-flex cursor-pointer items-center gap-2 text-[13px]">
      <BaseCheckbox.Root
        id={inputId}
        className={cn(
          'focus-ring glass flex size-4 items-center justify-center rounded-[5px] transition-colors data-[checked]:border-primary data-[checked]:bg-primary data-[disabled]:opacity-50',
          className,
        )}
        {...props}
      >
        <BaseCheckbox.Indicator className="text-primary-fg">
          <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex">
            <Check className="size-3" strokeWidth={3} />
          </motion.span>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
