import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** 自定义细滚动条，悬停或滚动时显示。通过 className 设置高度，如 h-64 */
export function ScrollArea({ children, className }: { children: ReactNode; className?: string }) {
  const bar =
    'flex touch-none select-none p-0.5 opacity-0 transition-opacity data-[hovering]:opacity-100 data-[scrolling]:opacity-100';
  return (
    <BaseScrollArea.Root className={cn('relative overflow-hidden', className)}>
      <BaseScrollArea.Viewport className="size-full overscroll-contain">{children}</BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar orientation="vertical" className={cn(bar, 'w-2.5')}>
        <BaseScrollArea.Thumb className="w-full rounded-full bg-fg/25" />
      </BaseScrollArea.Scrollbar>
      <BaseScrollArea.Scrollbar orientation="horizontal" className={cn(bar, 'h-2.5 flex-col')}>
        <BaseScrollArea.Thumb className="h-full rounded-full bg-fg/25" />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
}
