import { Tooltip } from '@base-ui/react/tooltip';
import { type ReactNode, useEffect, useRef, useState } from 'react';

/** 表格单元格内容：超过最大宽度时省略，悬停或聚焦弹出完整内容 */
export function MarkdownCell({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [truncated, setTruncated] = useState(false);
  const [open, setOpen] = useState(false);
  const measure = () => {
    const el = ref.current;
    const next = !!el && el.scrollWidth > el.clientWidth;
    setTruncated(next);
    return next;
  };

  useEffect(() => {
    measure();
    if (!ref.current || typeof ResizeObserver === 'undefined') return;
    // 字体加载、公式渲染、块展开都会改变宽度
    const observer = new ResizeObserver(() => measure());
    observer.observe(ref.current);
    return () => observer.disconnect();
  });

  return (
    // 只有被截断的单元格才弹出详情
    <Tooltip.Root open={open} onOpenChange={(next) => setOpen(next && measure())}>
      <Tooltip.Trigger delay={200} render={<div ref={ref} className="gl-cell" tabIndex={truncated ? 0 : undefined} />}>
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={6} className="z-50">
          <Tooltip.Popup className="gl-prose surface max-h-60 max-w-sm overflow-auto rounded-lg border border-line px-3 py-2 text-sm shadow-lg">
            {children}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
