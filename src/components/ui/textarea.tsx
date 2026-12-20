import type { TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { invalidCls } from '../../lib/styles';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        'glass min-h-20 w-full resize-y rounded-lg px-2.5 py-2 text-[13px] text-fg outline-none transition-shadow placeholder:text-muted/70 focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40 disabled:opacity-50',
        invalid && invalidCls,
        className,
      )}
      {...props}
    />
  );
}
