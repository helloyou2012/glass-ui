import { Input as BaseInput } from '@base-ui/react/input';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface InputGroupProps extends Omit<ComponentProps<typeof BaseInput>, 'render' | 'prefix'> {
  /** 左侧附加内容，如 "https://" 或图标 */
  prefix?: ReactNode;
  /** 右侧附加内容，如 ".com"、"元" 或按钮 */
  suffix?: ReactNode;
  invalid?: boolean;
  wrapperClassName?: string;
}

const addon = 'flex shrink-0 items-center bg-glass px-2.5 text-[13px] text-muted [&>svg]:size-3.5';

/** 带前后缀的输入框，附加内容与输入框共用一个边框与聚焦光环 */
export function InputGroup({ prefix, suffix, invalid, wrapperClassName, className, ...props }: InputGroupProps) {
  return (
    <div
      className={cn(
        'glass flex h-(--control-md) items-stretch overflow-hidden rounded-lg focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40',
        invalid && 'border-danger/60 ring-1 ring-danger/30',
        wrapperClassName,
      )}
    >
      {prefix && <span className={cn(addon, 'border-r border-line')}>{prefix}</span>}
      <BaseInput
        aria-invalid={invalid || undefined}
        className={cn(
          'min-w-0 flex-1 bg-transparent px-2.5 text-[13px] outline-none placeholder:text-muted/70 disabled:opacity-50',
          className,
        )}
        {...props}
      />
      {suffix && <span className={cn(addon, 'border-l border-line')}>{suffix}</span>}
    </div>
  );
}
