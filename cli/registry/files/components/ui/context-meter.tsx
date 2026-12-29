import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type ContextTone = 'primary' | 'success' | 'warning' | 'danger' | 'muted';

export interface ContextSegment {
  label: string;
  /** 该段占用的 token 数 */
  value: number;
  tone?: ContextTone;
}

export interface ContextMeterProps {
  /** 已使用的 token 数 */
  used: number;
  /** 上下文窗口上限（token 数） */
  limit: number;
  /** 按类别拆分已用 token，显示为分段条与图例 */
  segments?: ContextSegment[];
  label?: ReactNode;
  /** 分段条是否显示图例，默认显示 */
  legend?: boolean;
  className?: string;
}

const toneCls: Record<ContextTone, string> = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  muted: 'bg-muted',
};

function formatTokens(n: number) {
  if (n < 1000) return String(Math.round(n));
  if (n < 1_000_000) {
    const k = n / 1000;
    return `${Number(k.toFixed(k < 10 ? 1 : 0))}k`;
  }
  return `${Number((n / 1_000_000).toFixed(1))}M`;
}

/** 上下文窗口用量：数值、百分比与按类别拆分的分段进度条 */
export function ContextMeter({
  used,
  limit,
  segments,
  label = '上下文用量',
  legend = true,
  className,
}: ContextMeterProps) {
  const safeUsed = Math.max(0, used);
  const safeLimit = Math.max(0, limit);
  const pct = safeLimit > 0 ? Math.min(100, (safeUsed / safeLimit) * 100) : 0;
  const near = pct >= 90;
  const warn = pct >= 75;
  const ariaLabel = typeof label === 'string' ? label : '上下文用量';
  const pctText = `${Math.round(pct)}%`;

  const barCls = near ? 'bg-danger' : warn ? 'bg-warning' : 'bg-primary';

  return (
    <div className={cn('w-full', className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
        <span className="font-medium text-muted">{label}</span>
        <span className={cn('tabular-nums', near ? 'text-danger' : warn ? 'text-warning' : 'text-muted')}>
          {formatTokens(safeUsed)} / {formatTokens(safeLimit)} · {pctText}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        aria-valuenow={Math.min(safeUsed, safeLimit)}
        aria-valuetext={`${formatTokens(safeUsed)} / ${formatTokens(safeLimit)}（${pctText}）`}
        className="flex h-2 w-full gap-px overflow-hidden rounded-full bg-fill"
      >
        {segments && segments.length > 0 ? (
          segments.map((s) => {
            const w = safeLimit > 0 ? Math.min(100, Math.max(0, (s.value / safeLimit) * 100)) : 0;
            return (
              <span
                key={s.label}
                className={cn('h-full transition-[width] duration-500 ease-out', toneCls[s.tone ?? 'primary'])}
                style={{ width: `${w}%` }}
              />
            );
          })
        ) : (
          <span
            className={cn('h-full rounded-full transition-[width] duration-500 ease-out', barCls)}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>
      {near && <p className="mt-1.5 text-xs text-danger">即将达到上下文上限，较早的消息可能被截断。</p>}
      {segments && segments.length > 0 && legend && (
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          {segments.map((s) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <span aria-hidden className={cn('size-2 shrink-0 rounded-full', toneCls[s.tone ?? 'primary'])} />
              <span>{s.label}</span>
              <span className="tabular-nums">{formatTokens(s.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
