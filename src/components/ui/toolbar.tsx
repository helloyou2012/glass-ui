import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

/** 工具栏：Tab 只停在一个按钮上，← → 在按钮之间移动（roving focus） */
export function Toolbar({ className, ...p }: ComponentProps<typeof BaseToolbar.Root>) {
  return (
    <BaseToolbar.Root className={cn('glass inline-flex items-center gap-0.5 rounded-lg p-0.5', className)} {...p} />
  );
}
export interface ToolbarButtonProps extends Omit<ComponentProps<typeof BaseToolbar.Button>, 'render'> {
  pressed?: boolean;
}
export function ToolbarButton({ pressed, className, ...p }: ToolbarButtonProps) {
  return (
    <BaseToolbar.Button
      aria-pressed={pressed}
      className={cn(
        'focus-ring flex h-[calc(var(--control-sm)-4px)] min-w-[calc(var(--control-sm)-4px)] items-center justify-center gap-1.5 rounded-md px-2 text-[13px] text-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-40 [&>svg]:size-4',
        pressed && 'glass-strong text-fg',
        className,
      )}
      {...p}
    />
  );
}
export const ToolbarSeparator = ({ className }: { className?: string }) => (
  <BaseToolbar.Separator className={cn('mx-1 h-4 w-px bg-line', className)} />
);
export const ToolbarGroup = BaseToolbar.Group;
