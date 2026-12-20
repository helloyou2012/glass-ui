import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { itemCls, popupCls } from '../../lib/styles';

export type MenuEntry =
  'separator' | { label: string; icon?: ReactNode; danger?: boolean; disabled?: boolean; onSelect?: () => void };

export interface MenuProps {
  trigger: ReactElement;
  items: MenuEntry[];
}

export function Menu({ trigger, items }: MenuProps) {
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner sideOffset={6} align="start" className="z-50">
          <BaseMenu.Popup className={cn(popupCls, 'min-w-44')}>
            {items.map((it, i) =>
              it === 'separator' ? (
                <BaseMenu.Separator key={i} className="my-1 h-px bg-line" />
              ) : (
                <BaseMenu.Item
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
                </BaseMenu.Item>
              ),
            )}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
