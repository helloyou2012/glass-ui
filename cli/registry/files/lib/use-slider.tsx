import { motion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * 滑动指示块：根据当前选中项的 offsetLeft / offsetWidth 做纯水平弹簧动画。
 * 容器需要 `relative` 且内边距为 2px（p-0.5），选项需要 `relative`。
 */
export function useSlider(active: string) {
  const els = useRef(new Map<string, HTMLElement>());
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);

  const measure = useCallback(() => {
    const el = els.current.get(active);
    if (el)
      setBox((b) =>
        b && b.x === el.offsetLeft && b.w === el.offsetWidth ? b : { x: el.offsetLeft, w: el.offsetWidth },
      );
  }, [active]);

  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    els.current.forEach((e) => {
      ro.observe(e);
    });
    return () => ro.disconnect();
  }, [measure]);

  const ref = (v: string) => (el: HTMLElement | null) => {
    if (el) els.current.set(v, el);
    else els.current.delete(v);
  };

  const indicator = box && (
    <motion.span
      aria-hidden
      className="glass-strong pointer-events-none absolute bottom-0.5 left-0 top-0.5 rounded-md"
      initial={false}
      animate={{ x: box.x, width: box.w }}
      transition={{ type: 'spring', stiffness: 520, damping: 40 }}
    />
  );
  return { ref, indicator };
}
