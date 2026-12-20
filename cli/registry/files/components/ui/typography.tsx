import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const heading = {
  1: 'text-3xl font-semibold tracking-tight',
  2: 'text-2xl font-semibold tracking-tight',
  3: 'text-lg font-semibold tracking-tight',
  4: 'text-sm font-semibold',
} as const;

export function Heading({
  level = 2,
  className,
  ...p
}: HTMLAttributes<HTMLHeadingElement> & { level?: 1 | 2 | 3 | 4 }) {
  const Tag = `h${level}` as ElementType;
  return <Tag className={cn(heading[level], className)} {...p} />;
}
export function Text({
  muted,
  size = 'md',
  className,
  ...p
}: HTMLAttributes<HTMLParagraphElement> & { muted?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <p
      className={cn({ sm: 'text-xs', md: 'text-[13.5px]', lg: 'text-base' }[size], muted && 'text-muted', className)}
      {...p}
    />
  );
}
export function Code({ className, ...p }: HTMLAttributes<HTMLElement>) {
  return <code className={cn('rounded bg-fill px-1.5 py-0.5 font-mono text-[0.85em]', className)} {...p} />;
}
