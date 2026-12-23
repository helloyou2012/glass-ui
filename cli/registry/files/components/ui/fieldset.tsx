import type { FieldsetHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface FieldsetProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'title'> {
  legend: ReactNode;
  description?: ReactNode;
}

/** 表单分组：原生 fieldset + legend，屏幕阅读器会把组名与每个字段一起朗读 */
export function Fieldset({ legend, description, className, children, ...p }: FieldsetProps) {
  return (
    <fieldset className={cn('glass min-w-0 rounded-xl p-4', className)} {...p}>
      <legend className="float-left w-full text-sm font-semibold">{legend}</legend>
      {description && <p className="clear-both mb-3 mt-1 text-[13px] text-muted">{description}</p>}
      <div className={cn('clear-both flex flex-col gap-4', !description && 'pt-3')}>{children}</div>
    </fieldset>
  );
}
