import { Radio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { motion } from 'motion/react';
import { type ReactNode, useId } from 'react';
import { cn } from '../../lib/cn';

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
}
export interface RadioGroupProps {
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

export function RadioGroup({ options, onValueChange, className, ...props }: RadioGroupProps) {
  const uid = useId();
  return (
    <BaseRadioGroup
      className={cn('flex flex-col gap-2', className)}
      onValueChange={(v) => onValueChange?.(v as string)}
      {...props}
    >
      {options.map((o, i) => {
        const inputId = `${uid}-${i}`;
        return (
          <label key={o.value} htmlFor={inputId} className="flex cursor-pointer items-start gap-2 text-[13px]">
            <Radio.Root
              id={inputId}
              value={o.value}
              className="focus-ring glass mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full transition-colors data-[checked]:border-primary data-[checked]:bg-primary"
            >
              <Radio.Indicator>
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="block size-1.5 rounded-full bg-white"
                />
              </Radio.Indicator>
            </Radio.Root>
            <span>
              {o.label}
              {o.description && <span className="block text-xs text-muted">{o.description}</span>}
            </span>
          </label>
        );
      })}
    </BaseRadioGroup>
  );
}
