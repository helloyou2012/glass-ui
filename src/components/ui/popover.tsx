import { Popover as BasePopover } from '@base-ui/react/popover';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { popupCls } from '../../lib/styles';

export interface PopoverProps {
  trigger: ReactElement;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Popover({ trigger, title, description, children, className }: PopoverProps) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={8} className="z-50">
          <BasePopover.Popup className={cn(popupCls, 'w-72 rounded-xl p-4', className)}>
            {title && <BasePopover.Title className="text-sm font-semibold">{title}</BasePopover.Title>}
            {description && (
              <BasePopover.Description className="mt-1 text-[13px] text-muted">{description}</BasePopover.Description>
            )}
            {children && <div className="mt-3">{children}</div>}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
