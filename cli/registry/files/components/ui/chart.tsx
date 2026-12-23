import { motion } from 'motion/react';
import { useId, useState } from 'react';
import { cn } from '../../lib/cn';
import { compactNumber, niceTicks } from '../../lib/ticks';

export const chartColors = ['var(--primary)', '#38bdf8', '#818cf8', '#2dd4bf', '#f59e0b', '#f472b6'];
const colorOf = (i: number, c?: string) => c ?? chartColors[i % chartColors.length];

function Legend({ series }: { series: { name: string; color?: string }[] }) {
  return (
    <div className="mb-2 flex flex-wrap gap-3 text-xs text-muted">
      {series.map((s, i) => (
        <span key={s.name} className="flex items-center gap-1.5">
          <i className="size-2 rounded-full" style={{ background: colorOf(i, s.color) }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}

function YAxis({
  ticks,
  min,
  max,
  format,
}: {
  ticks: number[];
  min: number;
  max: number;
  format: (n: number) => string;
}) {
  return (
    <div aria-hidden className="relative w-9 shrink-0 text-right text-[11px] tabular-nums text-muted">
      {ticks.map((t) => (
        <span
          key={t}
          className="absolute right-1.5 -translate-y-1/2"
          style={{ top: `${100 - ((t - min) / (max - min)) * 100}%` }}
        >
          {format(t)}
        </span>
      ))}
    </div>
  );
}
const Grid = ({ ticks, min, max }: { ticks: number[]; min: number; max: number }) => (
  <>
    {ticks.map((t) => (
      <div
        key={t}
        className="absolute inset-x-0 border-t border-dashed border-line"
        style={{ top: `${100 - ((t - min) / (max - min)) * 100}%` }}
      />
    ))}
  </>
);

/* ───── 柱状图：单系列、多系列分组、堆叠；带坐标轴与悬停提示 ───── */
export interface BarSeries {
  name: string;
  data: number[];
  color?: string;
}
export interface BarChartProps {
  /** 简单用法：单系列 */
  data?: { label: string; value: number }[];
  /** 多系列用法：与 labels 搭配 */
  series?: BarSeries[];
  labels?: string[];
  stacked?: boolean;
  height?: number;
  showAxis?: boolean;
  yFormat?: (n: number) => string;
  className?: string;
}

export function BarChart({
  data,
  series: s,
  labels: l,
  stacked,
  height = 180,
  showAxis = true,
  yFormat = compactNumber,
  className,
}: BarChartProps) {
  const labels = l ?? data?.map((d) => d.label) ?? [];
  const series: BarSeries[] = s ?? [{ name: '数值', data: data?.map((d) => d.value) ?? [] }];
  const [hover, setHover] = useState<number | null>(null);
  const totals = labels.map((_, i) =>
    stacked ? series.reduce((a, x) => a + (x.data[i] ?? 0), 0) : Math.max(...series.map((x) => x.data[i] ?? 0)),
  );
  const { ticks, min, max } = niceTicks(0, Math.max(...totals, 1));
  const pct = (v: number) => `${(v / max) * 100}%`;

  return (
    <div
      role="img"
      aria-label={`柱状图：${labels.map((l, i) => `${l} ${series.map((x) => x.data[i]).join(' / ')}`).join('，')}`}
      className={cn('w-full', className)}
    >
      {series.length > 1 && <Legend series={series} />}
      <div className="flex" style={{ height }}>
        {showAxis && <YAxis ticks={ticks} min={min} max={max} format={yFormat} />}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: hover-only chart tooltip; the chart exposes its data through its accessible name */}
        <div role="presentation" className="relative flex-1" onMouseLeave={() => setHover(null)}>
          <Grid ticks={ticks} min={min} max={max} />
          <div className="relative flex h-full items-end gap-2">
            {labels.map((lab, i) => (
              // biome-ignore lint/a11y/noStaticElementInteractions: hovering a data category only updates the visual tooltip
              <div
                key={lab}
                role="presentation"
                className="relative flex h-full flex-1 items-end"
                onMouseEnter={() => setHover(i)}
              >
                <div
                  className={cn('flex h-full w-full items-end', stacked ? 'flex-col-reverse justify-start' : 'gap-0.5')}
                >
                  {series.map((x, si) => (
                    <motion.div
                      key={x.name}
                      className={cn(
                        'min-w-0 transition-opacity',
                        stacked ? 'w-full' : 'flex-1 rounded-t-md',
                        stacked && si === series.length - 1 && 'rounded-t-md',
                        hover !== null && hover !== i && 'opacity-50',
                      )}
                      style={{ background: colorOf(si, x.color), opacity: undefined }}
                      initial={{ height: 0 }}
                      animate={{ height: pct(x.data[i] ?? 0) }}
                      transition={{ type: 'spring', stiffness: 180, damping: 24, delay: i * 0.03 }}
                      data-testid="bar"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          {hover !== null && (
            <div
              className="surface pointer-events-none absolute top-1 z-10 rounded-lg px-2 py-1 text-[11px]"
              style={{
                left: `${((hover + 0.5) / labels.length) * 100}%`,
                transform: `translateX(${hover > labels.length / 2 ? 'calc(-100% - 8px)' : '8px'})`,
              }}
            >
              <div className="text-muted">{labels[hover]}</div>
              {series.map((x, si) => (
                <div key={x.name} className="flex items-center gap-1.5 tabular-nums">
                  <i className="size-1.5 rounded-full" style={{ background: colorOf(si, x.color) }} />
                  {x.name} {x.data[hover]}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className={cn('mt-2 flex gap-2 text-xs text-muted', showAxis && 'ml-9')}>
        {labels.map((lab) => (
          <div key={lab} className="flex-1 truncate text-center">
            {lab}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───── 折线 / 面积图：多条线、坐标轴、悬停十字线 ───── */
export interface LineSeries {
  name: string;
  data: number[];
  color?: string;
}
export interface LineChartProps {
  series: LineSeries[];
  labels: string[];
  height?: number;
  /** 折线下方填充渐变，即面积图 */
  area?: boolean;
  showAxis?: boolean;
  yFormat?: (n: number) => string;
  className?: string;
}

export function LineChart({
  series,
  labels,
  height = 180,
  area,
  showAxis = true,
  yFormat = compactNumber,
  className,
}: LineChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const uid = useId();
  const all = series.flatMap((s) => s.data);
  const { ticks, min, max } = niceTicks(Math.min(...all), Math.max(...all));
  const n = labels.length;
  const x = (i: number) => (i / (n - 1)) * 100;
  const y = (v: number) => 100 - ((v - min) / (max - min)) * 100;
  const path = (d: number[]) => d.map((v, j) => `${j ? 'L' : 'M'}${x(j).toFixed(2)},${y(v).toFixed(2)}`).join(' ');

  return (
    <div
      role="img"
      aria-label={`折线图：${series.map((s) => `${s.name}（${labels.map((l, i) => `${l} ${s.data[i]}`).join('，')}）`).join('；')}`}
      className={cn('w-full', className)}
    >
      <Legend series={series} />
      <div className="flex" style={{ height }}>
        {showAxis && <YAxis ticks={ticks} min={min} max={max} format={yFormat} />}
        <div
          className="relative flex-1"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setHover(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))));
          }}
          onPointerLeave={() => setHover(null)}
        >
          <Grid ticks={ticks} min={min} max={max} />
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden
          >
            <defs>
              {series.map((s, i) => (
                <linearGradient key={s.name} id={`${uid}-${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={colorOf(i, s.color)} stopOpacity="0.3" />
                  <stop offset="1" stopColor={colorOf(i, s.color)} stopOpacity="0" />
                </linearGradient>
              ))}
            </defs>
            {area &&
              series.map((s, i) => (
                <path
                  key={`a${s.name}`}
                  d={`${path(s.data)} L100,100 L0,100 Z`}
                  fill={`url(#${uid}-${i})`}
                  data-testid="area"
                />
              ))}
            {series.map((s, i) => (
              <path
                key={s.name}
                d={path(s.data)}
                fill="none"
                strokeWidth="1.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ stroke: colorOf(i, s.color) }}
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
                  style={{ left: `${x(hover)}%`, top: `${y(s.data[hover])}%`, background: colorOf(i, s.color) }}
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
      </div>
      <div className={cn('mt-2 flex justify-between text-xs text-muted', showAxis && 'ml-9')}>
        {labels.map((lab, i) => (
          <span key={i} className={i % Math.ceil(n / 6) ? 'invisible' : ''}>
            {lab}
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
  let acc = 0;
  return (
    <div className={cn('flex flex-wrap items-center gap-6', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 40 40"
          role="img"
          aria-label={`环形图：${data.map((d) => `${d.label} ${d.value}（${Math.round((d.value / total) * 100)}%）`).join('，')}`}
          className="size-full -rotate-90"
        >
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
