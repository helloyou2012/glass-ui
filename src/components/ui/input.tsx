import { Input as BaseInput } from '@base-ui/react/input';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { invalidCls } from '../../lib/styles';

export interface InputProps extends Omit<ComponentProps<typeof BaseInput>, 'render'> {
  icon?: ReactNode;
  invalid?: boolean;
  /** 去掉玻璃底色与边框，嵌在简约风卡片内部时使用 */
  plain?: boolean;
}

export function Input({ icon, invalid, plain, className, ...props }: InputProps) {
  return (
    <div
      className={cn(
        'group flex h-(--control-md) items-center gap-2 rounded-lg px-2.5 transition-shadow focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40',
        plain ? 'border border-transparent' : 'glass',
        invalid && invalidCls,
        className,
      )}
    >
      {icon && <span className="text-muted [&>svg]:size-3.5">{icon}</span>}
      <BaseInput
        aria-invalid={invalid || undefined}
        className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-muted/70 disabled:opacity-50"
        {...props}
      />
    </div>
  );
}
