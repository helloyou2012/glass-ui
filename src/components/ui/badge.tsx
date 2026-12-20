import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const tones = {
  neutral: 'text-muted bg-glass',
  blue: 'text-primary bg-primary/12 border-primary/25',
  green: 'text-success bg-success/12 border-success/25',
  amber: 'text-warning bg-warning/12 border-warning/25',
  red: 'text-danger bg-danger/12 border-danger/25',
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof tones;
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1 whitespace-nowrap rounded-full border border-line px-2 text-[11px] font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
