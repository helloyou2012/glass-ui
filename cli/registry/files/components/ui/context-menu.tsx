import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { itemCls, popupCls } from '../../lib/styles';
import type { MenuEntry } from './menu';

export interface ContextMenuProps {
  children: ReactNode;
  items: MenuEntry[];
  className?: string;
}

/** 右键 / 长按触发的菜单，条目配置与 Menu 相同 */
export function ContextMenu({ children, items, className }: ContextMenuProps) {
  return (
    <BaseContextMenu.Root>
      <BaseContextMenu.Trigger className={className}>{children}</BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner className="z-50">
          <BaseContextMenu.Popup className={cn(popupCls, 'min-w-44')}>
            {items.map((it, i) =>
              it === 'separator' ? (
                <BaseContextMenu.Separator key={i} className="my-1 h-px bg-line" />
              ) : (
                <BaseContextMenu.Item
                  key={i}
                  disabled={it.disabled}
                  onClick={it.onSelect}
                  className={cn(
                    itemCls,
                    'data-[disabled]:opacity-40 [&>svg]:size-3.5 [&>svg]:text-muted',
                    it.danger && 'text-danger data-[highlighted]:bg-danger/15 [&>svg]:text-danger',
                  )}
                >
                  {it.icon}
                  {it.label}
                </BaseContextMenu.Item>
              ),
            )}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  );
}
