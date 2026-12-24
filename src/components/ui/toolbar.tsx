import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';
import { isIconOnly } from '../../lib/is-icon-only';

/** 工具栏：Tab 只停在一个按钮上，← → 在按钮之间移动（roving focus） */
export interface ToolbarProps extends ComponentProps<typeof BaseToolbar.Root> {
  /** 嵌在卡片、输入框内部时用：不带玻璃底色、边框和阴影 */
  plain?: boolean;
}
export function Toolbar({ plain, className, ...p }: ToolbarProps) {
  return (
    <BaseToolbar.Root
      className={cn('inline-flex items-center gap-0.5 rounded-lg', !plain && 'glass p-0.5', className)}
      {...p}
    />
  );
}
export interface ToolbarButtonProps extends Omit<ComponentProps<typeof BaseToolbar.Button>, 'render'> {
  pressed?: boolean;
  /** 快捷键提示，拼进原生 tooltip */
  shortcut?: string;
  /** 正方形按钮。默认按子节点自动判断 */
  iconOnly?: boolean;
}
export function ToolbarButton({ pressed, shortcut, title, iconOnly, className, ...p }: ToolbarButtonProps) {
  const label = title ?? p['aria-label'];
  const square = iconOnly ?? isIconOnly(p.children);
  return (
    <BaseToolbar.Button
      title={label && shortcut ? `${label}（${shortcut}）` : label}
      aria-pressed={pressed}
      className={cn(
        'focus-ring flex h-[calc(var(--control-sm)-4px)] min-w-[calc(var(--control-sm)-4px)] items-center justify-center gap-1.5 rounded-md text-[13px] text-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-40 [&>svg]:size-4',
        square ? 'w-[calc(var(--control-sm)-4px)] shrink-0' : 'px-2',
        pressed && 'glass-strong toolbar-pressed text-fg',
        className,
      )}
      {...p}
    />
  );
}
export const ToolbarSeparator = ({ className }: { className?: string }) => (
  <BaseToolbar.Separator className={cn('mx-1 h-4 w-px bg-line', className)} />
);
/** 把后面的内容推到工具栏末端 */
export const ToolbarSpacer = () => <div aria-hidden className="flex-1" />;
export const ToolbarGroup = BaseToolbar.Group;
