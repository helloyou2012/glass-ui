import { Button as BaseButton } from '@base-ui/react/button';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Children, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { isIconOnly } from '../../lib/is-icon-only';

const variants = {
  primary: 'bg-solid text-primary-fg hover:brightness-110',
  glass: 'glass text-fg hover:bg-glass-strong',
  ghost: 'text-muted hover:text-fg hover:bg-hover',
  danger: 'bg-danger text-white hover:brightness-110',
} as const;
// 纯图标按钮：宽度等于高度
const squares = {
  sm: 'w-(--control-sm) shrink-0 px-0',
  md: 'w-(--control-md) shrink-0 px-0',
  lg: 'w-(--control-lg) shrink-0 px-0',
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
  /** 正方形按钮。默认自动判断：只有 icon，或子节点只有一个图标 */
  iconOnly?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  iconOnly,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const square = iconOnly ?? (icon ? Children.count(children) === 0 : isIconOnly(children));
  return (
    <BaseButton
      render={<motion.button whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} />}
      disabled={disabled || loading}
      className={cn(
        'focus-ring inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-[background,filter,color] duration-150 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        square && squares[size],
        className,
      )}
      {...(props as object)}
    >
      {loading ? <Loader2 className="size-3.5 animate-spin" /> : icon}
      {square && loading ? null : children}
    </BaseButton>
  );
}
