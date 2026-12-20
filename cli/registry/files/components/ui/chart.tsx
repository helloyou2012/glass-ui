import { motion } from 'motion/react';
import { useState } from 'react';
import { cn } from '../../lib/cn';

export const chartColors = ['var(--primary)', '#38bdf8', '#818cf8', '#2dd4bf', '#f59e0b', '#f472b6'];

/* ───── 柱状图 ───── */
export interface BarChartProps {
  data: { label: string; value: number }[];
  height?: number;
  className?: string;
}

export function BarChart({ data, height = 180, className }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const summary = data.map((d) => `${d.label} ${d.value}`).join('，');
  return (
    <div role="img" aria-label={`柱状图：${summary}`} className={cn('w-full', className)}>
      <div className="relative" style={{ height }}>
        {[0, 0.5, 1].map((t) => (
          <div
            key={t}
            className="absolute inset-x-0 border-t border-dashed border-line"
            style={{ bottom: `${t * 100}%` }}
          />
        ))}
        <div className="relative flex h-full items-end gap-2">
          {data.map((d, i) => (
            <div key={d.label} className="group relative flex h-full flex-1 items-end">
              <motion.div
                className="w-full rounded-t-md bg-primary/70 transition-colors group-hover:bg-primary"
                initial={{ height: 0 }}
                animate={{ height: `${(d.value / max) * 100}%` }}
                transition={{ type: 'spring', stiffness: 180, damping: 24, delay: i * 0.03 }}
              />
              <span className="surface pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
                {d.value}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex gap-2 text-xs text-muted">
        {data.map((d) => (
          <div key={d.label} className="flex-1 truncate text-center">
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───── 折线图（支持多条，悬停显示数值） ───── */
export interface LineSeries {
  name: string;
  data: number[];
  color?: string;
}
export interface LineChartProps {
  series: LineSeries[];
  labels: string[];
  height?: number;
  className?: string;
}

export function LineChart({ series, labels, height = 180, className }: LineChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const all = series.flatMap((s) => s.data);
  const lo = Math.min(...all),
    hi = Math.max(...all);
  const pad = (hi - lo || 1) * 0.1;
  const min = lo - pad,
    span = hi + pad - min;
  const n = labels.length;
  const x = (i: number) => (i / (n - 1)) * 100;
  const y = (v: number) => 100 - ((v - min) / span) * 100;
  const summary = series.map((s) => `${s.name}（${labels.map((l, i) => `${l} ${s.data[i]}`).join('，')}）`).join('；');

  return (
    <div role="img" aria-label={`折线图：${summary}`} className={cn('w-full', className)}>
      <div className="mb-2 flex flex-wrap gap-3 text-xs text-muted">
        {series.map((s, i) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <i className="size-2 rounded-full" style={{ background: s.color ?? chartColors[i % chartColors.length] }} />
            {s.name}
          </span>
        ))}
      </div>
      <div
        className="relative"
        style={{ height }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))));
        }}
        onPointerLeave={() => setHover(null)}
      >
        {[0, 0.5, 1].map((t) => (
          <div
            key={t}
            className="absolute inset-x-0 border-t border-dashed border-line"
            style={{ top: `${t * 100}%` }}
          />
        ))}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-0 size-full overflow-visible"
        >
          {series.map((s, i) => (
            <path
              key={s.name}
              d={s.data.map((v, j) => `${j ? 'L' : 'M'}${x(j).toFixed(2)},${y(v).toFixed(2)}`).join(' ')}
              fill="none"
              strokeWidth="1.8"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ stroke: s.color ?? chartColors[i % chartColors.length] }}
            />
          ))}
        </svg>
        {hover !== null && (
          <>
            <div className="pointer-events-none absolute inset-y-0 w-px bg-line" style={{ left: `${x(hover)}%` }} />
            {series.map((s, i) => (
              <i
                key={s.name}
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg"
                style={{
                  left: `${x(hover)}%`,
                  top: `${y(s.data[hover])}%`,
                  background: s.color ?? chartColors[i % chartColors.length],
                }}
              />
            ))}
            <div
              className="surface pointer-events-none absolute top-1 z-10 rounded-lg px-2 py-1 text-[11px]"
              style={{
                left: `${x(hover)}%`,
                transform: `translateX(${hover > n / 2 ? 'calc(-100% - 10px)' : '10px'})`,
              }}
            >
              <div className="text-muted">{labels[hover]}</div>
              {series.map((s) => (
                <div key={s.name} className="tabular-nums">
                  {s.name} {s.data[hover]}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        {labels.map((l, i) => (
          <span key={i} className={i % Math.ceil(n / 6) ? 'invisible' : ''}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───── 环形图 ───── */
export interface DonutChartProps {
  data: { label: string; value: number; color?: string }[];
  size?: number;
  center?: React.ReactNode;
  className?: string;
}

export function DonutChart({ data, size = 140, center, className }: DonutChartProps) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  const summary = data.map((d) => `${d.label} ${d.value}（${Math.round((d.value / total) * 100)}%）`).join('，');
  let acc = 0;
  return (
    <div className={cn('flex flex-wrap items-center gap-6', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 40 40" role="img" aria-label={`环形图：${summary}`} className="size-full -rotate-90">
          <circle cx="20" cy="20" r="15.915" fill="none" strokeWidth="5" className="stroke-glass-strong" />
          {data.map((d, i) => {
            const pct = (d.value / total) * 100;
            const off = acc;
            acc += pct;
            return (
              <motion.circle
                key={d.label}
                cx="20"
                cy="20"
                r="15.915"
                fill="none"
                strokeWidth="5"
                pathLength={100}
                strokeDashoffset={-off}
                initial={{ strokeDasharray: '0 100' }}
                animate={{ strokeDasharray: `${Math.max(pct - 0.8, 0)} ${100 - Math.max(pct - 0.8, 0)}` }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: 'easeOut' }}
                style={{ stroke: d.color ?? chartColors[i % chartColors.length] }}
              />
            );
          })}
        </svg>
        {center && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>
        )}
      </div>
      <ul className="flex flex-col gap-1.5 text-[13px]">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <i className="size-2 rounded-full" style={{ background: d.color ?? chartColors[i % chartColors.length] }} />
            <span className="text-muted">{d.label}</span>
            <span className="ml-auto pl-4 tabular-nums">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
