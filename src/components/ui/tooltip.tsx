import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';

export const TooltipProvider = BaseTooltip.Provider;

export interface TooltipProps {
  content: ReactNode;
  children: ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** 是否显示指向触发元素的箭头，默认显示 */
  arrow?: boolean;
}

export function Tooltip({ content, children, side = 'top', arrow = true }: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={8} className="group/tooltip z-50">
          <BaseTooltip.Popup className="rounded-md bg-tooltip px-2.5 py-1.5 text-xs font-medium text-tooltip-fg transition-[opacity,transform] duration-150 data-[ending-style]:scale-95 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
            {content}
            {arrow && (
              <BaseTooltip.Arrow className="absolute size-1.5 rotate-45 bg-tooltip group-data-[side=top]/tooltip:-bottom-[3px] group-data-[side=bottom]/tooltip:-top-[3px] group-data-[side=left]/tooltip:-right-[3px] group-data-[side=right]/tooltip:-left-[3px]" />
            )}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
