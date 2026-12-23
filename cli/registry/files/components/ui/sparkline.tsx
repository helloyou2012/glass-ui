import { useId } from 'react';
import { cn } from '../../lib/cn';

export interface SparklineProps {
  data: number[];
  min?: number;
  max?: number;
  height?: number;
  /** 折线下方的渐变填充 */
  fill?: boolean;
  /** 无障碍名称，如“近 7 天营收趋势”。不提供时按装饰图处理（对屏幕阅读器隐藏），请在旁边用文字给出数值 */
  label?: string;
  className?: string;
}

/** 无依赖的 SVG 迷你折线图，颜色取自 currentColor（默认主色） */
export function Sparkline({ data, min, max, height = 48, fill = true, label, className }: SparklineProps) {
  const id = useId();
  if (data.length < 2) return null;
  const lo = min ?? Math.min(...data);
  const hi = max ?? Math.max(...data);
  const span = hi - lo || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * 100, 100 - ((v - lo) / span) * 92 - 4] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ height }}
      className={cn('w-full overflow-visible text-primary', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={`${line} L100,100 L0,100 Z`} fill={`url(#${id})`} />}
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
