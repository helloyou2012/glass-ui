import type { CSSProperties, HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const align = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' } as const;
const justify = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between' } as const;

/** 间距单位为 4px：gap={3} 即 12px */
export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'column';
  gap?: number;
  align?: keyof typeof align;
  justify?: keyof typeof justify;
  wrap?: boolean;
}
export function Stack({
  direction = 'column',
  gap = 3,
  align: a,
  justify: j,
  wrap,
  className,
  style,
  ...p
}: StackProps) {
  const s: CSSProperties = {
    display: 'flex',
    flexDirection: direction,
    gap: gap * 4,
    alignItems: a && align[a],
    justifyContent: j && justify[j],
    flexWrap: wrap ? 'wrap' : undefined,
    ...style,
  };
  return <div className={className} style={s} {...p} />;
}

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** 固定列数 */
  cols?: number;
  /** 或者：每列最小宽度（px），自动换行 */
  minChildWidth?: number;
  gap?: number;
}
export function Grid({ cols, minChildWidth, gap = 3, className, style, ...p }: GridProps) {
  const template = minChildWidth
    ? `repeat(auto-fit, minmax(min(${minChildWidth}px, 100%), 1fr))`
    : `repeat(${cols ?? 1}, minmax(0, 1fr))`;
  return (
    <div
      className={className}
      style={{ display: 'grid', gridTemplateColumns: template, gap: gap * 4, ...style }}
      {...p}
    />
  );
}

const sizes = { sm: 'max-w-2xl', md: 'max-w-4xl', lg: 'max-w-6xl', xl: 'max-w-7xl' } as const;
export function Container({
  size = 'lg',
  className,
  ...p
}: HTMLAttributes<HTMLDivElement> & { size?: keyof typeof sizes }) {
  return <div className={cn('mx-auto w-full px-4', sizes[size], className)} {...p} />;
}
