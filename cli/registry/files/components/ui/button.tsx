import { Button as BaseButton } from '@base-ui/react/button';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../lib/cn';

const variants = {
  primary: 'bg-solid text-primary-fg hover:brightness-110',
  glass: 'glass text-fg hover:bg-glass-strong',
  ghost: 'text-muted hover:text-fg hover:bg-hover',
  danger: 'bg-danger text-white hover:brightness-110',
} as const;
const sizes = {
  sm: 'h-(--control-sm) px-2.5 text-xs gap-1.5 rounded-md',
  md: 'h-(--control-md) px-3 text-[13px] gap-2 rounded-lg',
  lg: 'h-(--control-lg) px-4 text-sm gap-2 rounded-lg',
} as const;

export interface ButtonProps extends Omit<ComponentProps<typeof BaseButton>, 'render'> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      render={<motion.button whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} />}
      disabled={disabled || loading}
      className={cn(
        'focus-ring inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-[background,filter,color] duration-150 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...(props as object)}
    >
      {loading ? <Loader2 className="size-3.5 animate-spin" /> : icon}
      {children}
    </BaseButton>
  );
}
