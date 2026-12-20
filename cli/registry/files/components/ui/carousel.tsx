import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, type ReactNode, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

/** 基于 CSS scroll-snap 的轮播：触屏滑动、按钮、圆点三种方式切换 */
export function Carousel({ children, className }: { children: ReactNode; className?: string }) {
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  const goto = (n: number) => track.current?.scrollTo({ left: n * track.current.clientWidth, behavior: 'smooth' });
  const onScroll = () => {
    const t = track.current;
    if (t) setI(Math.round(t.scrollLeft / t.clientWidth));
  };
  const nav =
    'glass absolute top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full disabled:opacity-0';

  return (
    <section className={cn('relative', className)} aria-roledescription="轮播" aria-label="轮播">
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, n) => (
          <fieldset
            key={n}
            aria-roledescription="幻灯片"
            aria-label={`${n + 1} / ${slides.length}`}
            className="w-full shrink-0 snap-center"
          >
            {s}
          </fieldset>
        ))}
      </div>
      <button
        type="button"
        className={cn(nav, 'left-2')}
        disabled={i === 0}
        onClick={() => goto(i - 1)}
        aria-label="上一张"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        className={cn(nav, 'right-2')}
        disabled={i === slides.length - 1}
        onClick={() => goto(i + 1)}
        aria-label="下一张"
      >
        <ChevronRight className="size-4" />
      </button>
      <div className="mt-3 flex justify-center gap-1.5">
        {slides.map((_, n) => (
          <button
            type="button"
            key={n}
            onClick={() => goto(n)}
            aria-label={`第 ${n + 1} 张`}
            aria-current={n === i}
            className={cn(
              'focus-ring h-1.5 rounded-full transition-all',
              n === i ? 'w-5 bg-primary' : 'w-1.5 bg-muted/40',
            )}
          />
        ))}
      </div>
    </section>
  );
}
