import { NavigationMenu as Nav } from '@base-ui/react/navigation-menu';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { popupCls } from '../../lib/styles';

export interface NavigationMenuItem {
  label: string;
  /** 有 href 且没有 content：普通链接 */
  href?: string;
  /** 有 content：点击或悬停展开的面板，内容通常由 NavigationMenuLink 组成 */
  content?: ReactNode;
}

/** 站点导航：带下拉面板的顶部导航，面板之间切换有平滑过渡，← → 在项之间移动 */
export function NavigationMenu({ items, className }: { items: NavigationMenuItem[]; className?: string }) {
  const trigger =
    'focus-ring flex h-[calc(var(--control-sm)-4px)] items-center gap-1 rounded-md px-2.5 text-[13px] text-muted transition-colors hover:text-fg data-[popup-open]:glass-strong data-[popup-open]:text-fg';
  return (
    <Nav.Root className={className}>
      <Nav.List className="glass inline-flex items-center gap-0.5 rounded-lg p-0.5">
        {items.map((it) => (
          <Nav.Item key={it.label}>
            {it.content ? (
              <>
                <Nav.Trigger className={trigger}>
                  {it.label}
                  <Nav.Icon>
                    <ChevronDown className="size-3.5" />
                  </Nav.Icon>
                </Nav.Trigger>
                <Nav.Content className="p-2 transition-[opacity,transform] duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
                  {it.content}
                </Nav.Content>
              </>
            ) : (
              <Nav.Link href={it.href} className={trigger}>
                {it.label}
              </Nav.Link>
            )}
          </Nav.Item>
        ))}
      </Nav.List>
      <Nav.Portal>
        <Nav.Positioner
          sideOffset={8}
          collisionPadding={12}
          className="z-50 h-[var(--positioner-height)] w-[var(--positioner-width)] transition-[top,left,right,bottom] duration-200"
        >
          <Nav.Popup
            className={cn(
              popupCls,
              'relative h-[var(--popup-height)] w-[var(--popup-width)] overflow-hidden rounded-xl p-0 transition-[width,height,opacity,transform] duration-200',
            )}
          >
            <Nav.Viewport className="relative size-full overflow-hidden" />
          </Nav.Popup>
        </Nav.Positioner>
      </Nav.Portal>
    </Nav.Root>
  );
}

export function NavigationMenuLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description?: string;
}) {
  return (
    <Nav.Link href={href} className="focus-ring block w-60 rounded-lg px-3 py-2 hover:bg-hover">
      <div className="text-[13px] font-medium">{title}</div>
      {description && <div className="mt-0.5 text-xs text-muted">{description}</div>}
    </Nav.Link>
  );
}
