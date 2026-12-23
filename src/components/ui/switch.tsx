import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { motion } from 'motion/react';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { cn } from '../../lib/cn';

export interface SwitchProps extends Omit<ComponentProps<typeof BaseSwitch.Root>, 'render' | 'children'> {
  label?: ReactNode;
}

export function Switch({ label, className, id, ...props }: SwitchProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className="inline-flex cursor-pointer items-center gap-2 text-[13px]">
      <BaseSwitch.Root
        id={inputId}
        className={cn(
          'focus-ring flex h-[18px] w-8 items-center justify-start rounded-full border p-[2px] transition-colors border-[var(--switch-off-border)] bg-[var(--switch-off)] data-[checked]:justify-end data-[checked]:border-primary data-[checked]:bg-primary data-[disabled]:opacity-50',
          className,
        )}
        {...props}
      >
        <BaseSwitch.Thumb
          render={<motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} />}
          className="block size-3.5 rounded-full bg-[var(--switch-thumb-off)] shadow-sm data-[checked]:bg-primary-fg"
        />
      </BaseSwitch.Root>
      {label}
    </label>
  );
}
