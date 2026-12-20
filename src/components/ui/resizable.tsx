import { Children, type KeyboardEvent, type PointerEvent, type ReactNode, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export interface ResizablePanelsProps {
  children: ReactNode;
  direction?: 'horizontal' | 'vertical';
  /** 各面板初始占比（百分比，和为 100）；默认平分 */
  defaultSizes?: number[];
  /** 每个面板的最小占比（百分比） */
  minSize?: number;
  className?: string;
}

/** 可拖拽调整的分栏。拖动或用方向键（Shift 加速）调整相邻两个面板 */
export function ResizablePanels({
  children,
  direction = 'horizontal',
  defaultSizes,
  minSize = 10,
  className,
}: ResizablePanelsProps) {
  const panels = Children.toArray(children);
  const [sizes, setSizes] = useState(() => defaultSizes ?? panels.map(() => 100 / panels.length));
  const box = useRef<HTMLDivElement>(null);
  const horizontal = direction === 'horizontal';

  const move = (i: number, delta: number) =>
    setSizes((s) => {
      const d = Math.max(-(s[i] - minSize), Math.min(s[i + 1] - minSize, delta));
      const n = [...s];
      n[i] += d;
      n[i + 1] -= d;
      return n;
    });

  const onDown = (i: number) => (e: PointerEvent) => {
    e.preventDefault();
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    const total = horizontal ? rect.width : rect.height;
    let last = horizontal ? e.clientX : e.clientY;
    const mv = (ev: globalThis.PointerEvent) => {
      const cur = horizontal ? ev.clientX : ev.clientY;
      move(i, ((cur - last) / total) * 100);
      last = cur;
    };
    const up = () => {
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', up);
    };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
  };
  const onKey = (i: number) => (e: KeyboardEvent) => {
    const [dec, inc] = horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    const step = e.shiftKey ? 10 : 2;
    if (e.key === dec) {
      e.preventDefault();
      move(i, -step);
    } else if (e.key === inc) {
      e.preventDefault();
      move(i, step);
    }
  };

  return (
    <div ref={box} className={cn('flex', horizontal ? 'flex-row' : 'flex-col', className)}>
      {panels.map((p, i) => (
        <div key={i} className="contents">
          <div
            className="min-h-0 min-w-0 overflow-auto"
            style={{ flexBasis: `${sizes[i]}%`, flexGrow: 0, flexShrink: 0 }}
          >
            {p}
          </div>
          {i < panels.length - 1 && (
            <hr
              tabIndex={0}
              aria-orientation={horizontal ? 'vertical' : 'horizontal'}
              aria-valuenow={Math.round(sizes[i])}
              aria-valuemin={minSize}
              aria-valuemax={100 - minSize}
              aria-label="调整面板大小"
              onPointerDown={onDown(i)}
              onKeyDown={onKey(i)}
              className={cn(
                "focus-ring group relative shrink-0 touch-none border-0 bg-line transition-colors before:absolute before:content-[''] hover:bg-primary/60 focus-visible:bg-primary",
                horizontal
                  ? 'h-auto w-px cursor-col-resize self-stretch before:-inset-x-1.5 before:inset-y-0'
                  : 'h-px w-auto cursor-row-resize self-stretch before:-inset-y-1.5 before:inset-x-0',
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
