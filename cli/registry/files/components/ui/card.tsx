import { type HTMLMotionProps, motion } from 'motion/react';
import { cn } from '../../lib/cn';

export interface CardProps extends HTMLMotionProps<'div'> {
  interactive?: boolean;
  strong?: boolean;
}

export function Card({ interactive, strong, className, ...props }: CardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className={cn('rounded-xl p-4', strong ? 'glass-strong' : 'glass', interactive && 'cursor-pointer', className)}
      {...props}
    />
  );
}
export const CardTitle = ({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn('text-sm font-semibold tracking-tight', className)} {...p} />
);
export const CardDescription = ({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn('mt-1 text-[13px] text-muted', className)} {...p} />
);
