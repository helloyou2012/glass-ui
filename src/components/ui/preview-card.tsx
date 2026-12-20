import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import type { ReactElement, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { popupCls } from '../../lib/styles';

/** 悬停在链接上时预览内容，trigger 应为 <a> */
export function PreviewCard({
  trigger,
  children,
  className,
}: {
  trigger: ReactElement;
  children: ReactNode;
  className?: string;
}) {
  return (
    <BasePreviewCard.Root>
      <BasePreviewCard.Trigger render={trigger} />
      <BasePreviewCard.Portal>
        <BasePreviewCard.Positioner sideOffset={8} className="z-50">
          <BasePreviewCard.Popup className={cn(popupCls, 'w-64 rounded-xl p-3', className)}>
            {children}
          </BasePreviewCard.Popup>
        </BasePreviewCard.Positioner>
      </BasePreviewCard.Portal>
    </BasePreviewCard.Root>
  );
}
