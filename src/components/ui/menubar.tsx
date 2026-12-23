import { Menu } from '@base-ui/react/menu';
import { Menubar as BaseMenubar } from '@base-ui/react/menubar';
import { cn } from '../../lib/cn';
import { itemCls, popupCls } from '../../lib/styles';
import type { MenuEntry } from './menu';

export interface MenubarProps {
  menus: { label: string; items: MenuEntry[] }[];
  className?: string;
}

/** 应用菜单栏（文件 / 编辑 / 视图…）：← → 在菜单间切换，打开一个后悬停其他菜单会直接切换 */
export function Menubar({ menus, className }: MenubarProps) {
  return (
    <BaseMenubar className={cn('glass inline-flex items-center gap-0.5 rounded-lg p-0.5', className)}>
      {menus.map((m) => (
        <Menu.Root key={m.label}>
          <Menu.Trigger className="focus-ring h-[calc(var(--control-sm)-4px)] rounded-md px-2.5 text-[13px] text-muted transition-colors hover:text-fg data-[popup-open]:glass-strong data-[popup-open]:text-fg">
            {m.label}
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner sideOffset={6} align="start" className="z-50">
              <Menu.Popup className={cn(popupCls, 'min-w-44')}>
                {m.items.map((it, i) =>
                  it === 'separator' ? (
                    <Menu.Separator key={i} className="my-1 h-px bg-line" />
                  ) : (
                    <Menu.Item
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
                    </Menu.Item>
                  ),
                )}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      ))}
    </BaseMenubar>
  );
}
