import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useId } from 'react';
import { type Control, Controller, type ControllerRenderProps, type FieldValues, type Path } from 'react-hook-form';
import { cn } from '../../lib/cn';

export interface FormFieldRenderProps<T extends FieldValues, N extends Path<T>> {
  field: ControllerRenderProps<T, N>;
  invalid: boolean;
  id: string;
}
export interface FormFieldProps<T extends FieldValues, N extends Path<T>> {
  control: Control<T>;
  name: N;
  label?: ReactNode;
  description?: ReactNode;
  className?: string;
  children: (p: FormFieldRenderProps<T, N>) => ReactNode;
}

/** 将 react-hook-form 的 Controller 与 label / 描述 / 错误提示组合在一起 */
export function FormField<T extends FieldValues, N extends Path<T>>({
  control,
  name,
  label,
  description,
  className,
  children,
}: FormFieldProps<T, N>) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className={cn('flex flex-col gap-1.5', className)}>
          {label && (
            <label htmlFor={id} className="text-xs font-medium">
              {label}
            </label>
          )}
          {children({ field, invalid: !!fieldState.error, id })}
          {description && !fieldState.error && <p className="text-xs text-muted">{description}</p>}
          <AnimatePresence initial={false}>
            {fieldState.error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden text-xs text-danger"
              >
                {fieldState.error.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}
    />
  );
}
