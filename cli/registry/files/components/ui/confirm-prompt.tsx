import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from './button';

export interface ConfirmDetail {
  label: ReactNode;
  value: ReactNode;
}

export type ConfirmPromptVariant = 'card' | 'minimal';

export interface ConfirmPromptProps {
  title: ReactNode;
  description?: ReactNode;
  /** 操作明细，例如工具名、参数、影响范围 */
  details?: ConfirmDetail[];
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** danger 用于删除、发布等高风险或不可撤销操作 */
  tone?: 'default' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  /** card：带玻璃背景与边框；minimal：无背景无边框 */
  variant?: ConfirmPromptVariant;
  // biome-ignore lint/suspicious/noConfusingVoidType: 允许同步与异步回调
  onConfirm: () => void | Promise<unknown>;
  // biome-ignore lint/suspicious/noConfusingVoidType: 允许同步与异步回调
  onCancel?: () => void | Promise<unknown>;
  onError?: (error: unknown) => void;
  className?: string;
}

/** AI 执行敏感操作前的确认卡片：展示标题、说明与操作明细，支持确认 / 取消 */
export function ConfirmPrompt({
  title,
  description,
  details,
  children,
  confirmLabel = '确认',
  cancelLabel = '取消',
  tone = 'default',
  loading = false,
  disabled = false,
  variant = 'card',
  onConfirm,
  onCancel,
  onError,
  className,
}: ConfirmPromptProps) {
  const minimal = variant === 'minimal';
  const danger = tone === 'danger';
  const Icon = danger ? ShieldAlert : ShieldCheck;
  const [busy, setBusy] = useState<'confirm' | 'cancel' | null>(null);

  // biome-ignore lint/suspicious/noConfusingVoidType: 允许同步与异步回调
  const run = async (kind: 'confirm' | 'cancel', fn: () => void | Promise<unknown>) => {
    if (busy || loading || disabled) return;
    try {
      setBusy(kind);
      await fn();
    } catch (error) {
      onError?.(error);
    } finally {
      setBusy(null);
    }
  };

  return (
    <fieldset
      aria-label={typeof title === 'string' ? title : '确认操作'}
      className={cn(
        'm-0 min-w-0 border-0 p-0',
        minimal ? 'rounded-lg p-1' : 'glass rounded-xl p-3',
        disabled && 'opacity-60',
        className,
      )}
    >
      <div className="flex gap-2.5">
        <span
          aria-hidden
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg',
            danger ? 'bg-danger/10 text-danger' : 'bg-primary/10 text-primary',
          )}
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium">{title}</div>
          {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
          {details && details.length > 0 && (
            <dl
              className={cn(
                'mt-2 space-y-1 text-xs',
                minimal ? 'ml-1 border-l border-line pl-2.5' : 'rounded-lg bg-fill p-2',
              )}
            >
              {details.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <dt className="shrink-0 text-muted">{item.label}</dt>
                  <dd className="min-w-0 flex-1 break-words font-mono text-[11px] text-fg/90">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {children && <div className="mt-2 text-xs text-muted">{children}</div>}
          <div className="mt-3 flex items-center justify-end gap-2">
            {onCancel && (
              <Button
                variant="ghost"
                size="sm"
                loading={busy === 'cancel'}
                disabled={disabled || loading || busy === 'confirm'}
                onClick={() => void run('cancel', onCancel)}
              >
                {cancelLabel}
              </Button>
            )}
            <Button
              variant={danger ? 'danger' : 'primary'}
              size="sm"
              loading={busy === 'confirm' || loading}
              disabled={disabled || busy === 'cancel'}
              onClick={() => void run('confirm', onConfirm)}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </fieldset>
  );
}
