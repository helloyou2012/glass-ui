import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { CheckCircle2, ChevronDown, ChevronRight, CircleAlert, Clock, LoaderCircle, Wrench } from 'lucide-react';
import { isValidElement, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { CodeBlock } from './code-block';

export type ToolCallStatus = 'pending' | 'running' | 'success' | 'error';
export type ToolCallVariant = 'card' | 'minimal';

export interface ToolCallProps {
  /** 工具名，如 web_search、read_file */
  name: string;
  status?: ToolCallStatus;
  /** 调用参数；字符串原样显示，其余格式化为 JSON 代码块 */
  args?: unknown;
  /** 调用结果；字符串原样显示，其余格式化为 JSON 代码块 */
  result?: unknown;
  error?: ReactNode;
  /** 运行用时（毫秒） */
  duration?: number;
  /** 参数代码块语言，默认自动判断：对象与 JSON 字符串用 json，其余 text */
  argsLang?: string;
  /** 出参代码块语言，默认自动判断：对象与 JSON 字符串用 json，其余 text */
  resultLang?: string;
  /** card：带玻璃背景与边框；minimal：无背景无边框，浅色文字，悬停图标切换为展开箭头 */
  variant?: ToolCallVariant;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const statusMeta = {
  pending: { label: '等待中', cls: 'text-muted', minimalCls: 'text-muted', Icon: Clock, spin: false },
  running: { label: '运行中', cls: 'text-primary', minimalCls: 'text-primary/70', Icon: LoaderCircle, spin: true },
  success: { label: '已完成', cls: 'text-success', minimalCls: 'text-success/75', Icon: CheckCircle2, spin: false },
  error: { label: '失败', cls: 'text-danger', minimalCls: 'text-danger/80', Icon: CircleAlert, spin: false },
} as const;

function formatCode(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === null || typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

function guessLang(value: unknown, text: string): string {
  if (typeof value === 'object' && value !== null) return 'json';
  const t = text.trim();
  if ((t.startsWith('{') && t.endsWith('}')) || (t.startsWith('[') && t.endsWith(']'))) {
    try {
      JSON.parse(t);
      return 'json';
    } catch {
      // 不是合法 JSON，按纯文本显示
    }
  }
  return 'text';
}

function formatDuration(ms: number) {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
}

/** AI 工具调用卡片：名称、状态、参数与结果（语法高亮代码块），可折叠展开 */
export function ToolCall({
  name,
  status = 'pending',
  args,
  result,
  error,
  duration,
  argsLang,
  resultLang,
  variant = 'card',
  defaultOpen = false,
  open,
  onOpenChange,
  className,
}: ToolCallProps) {
  const minimal = variant === 'minimal';
  const { label, cls, minimalCls, Icon, spin } = statusMeta[status];
  const hasBody = args !== undefined || result !== undefined || error !== undefined;
  const showDuration = duration !== undefined && status !== 'running' && status !== 'pending';

  const argsText = args === undefined ? undefined : formatCode(args);
  const argsCodeLang = argsLang ?? guessLang(args, argsText ?? '');
  const resultIsNode =
    result !== undefined &&
    (isValidElement(result) || (Array.isArray(result) && result.some((item) => isValidElement(item))));
  const resultText = result === undefined || resultIsNode ? undefined : formatCode(result);
  const resultCodeLang = resultLang ?? guessLang(result, resultText ?? '');
  const codeCls = minimal ? 'rounded-md bg-fill/60 p-2 text-muted' : 'rounded-lg bg-fill p-2';

  const header = minimal ? (
    <>
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <Wrench
          aria-hidden
          className="size-4 text-muted transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0"
        />
        {hasBody && (
          <ChevronRight
            aria-hidden
            className="absolute size-4 opacity-0 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[panel-open]:rotate-90"
          />
        )}
      </span>
      <span className="min-w-0 truncate font-mono text-xs">{name}</span>
      <span className={cn('flex shrink-0 items-center', minimalCls)} aria-live="polite">
        <Icon aria-hidden className={cn('size-3.5', spin && 'animate-spin motion-reduce:animate-none')} />
        <span className="sr-only">{label}</span>
      </span>
      {showDuration && <span className="shrink-0 text-xs tabular-nums text-muted">{formatDuration(duration)}</span>}
    </>
  ) : (
    <>
      <Wrench aria-hidden className="size-4 shrink-0 text-muted" />
      <span className="min-w-0 flex-1 truncate font-mono text-[13px] font-medium">{name}</span>
      <span className={cn('flex shrink-0 items-center gap-1 text-xs', cls)} aria-live="polite">
        <Icon aria-hidden className={cn('size-3.5', spin && 'animate-spin motion-reduce:animate-none')} />
        {label}
      </span>
      {showDuration && <span className="shrink-0 text-xs tabular-nums text-muted">{formatDuration(duration)}</span>}
      {hasBody && (
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-muted transition-transform duration-200 group-data-[panel-open]:rotate-180"
        />
      )}
    </>
  );

  const body = (
    <div
      className={cn(
        'space-y-2.5',
        minimal ? 'ml-3 border-l border-line py-1 pl-3 pr-1 text-xs' : 'border-t border-line px-3 py-2.5 text-[13px]',
      )}
    >
      {argsText !== undefined && (
        <div>
          <div className="mb-1 text-xs text-muted">参数</div>
          <CodeBlock code={argsText} lang={argsCodeLang} className={codeCls} />
        </div>
      )}
      {result !== undefined && (
        <div>
          <div className="mb-1 text-xs text-muted">结果</div>
          {resultText !== undefined ? (
            <CodeBlock code={resultText} lang={resultCodeLang} className={codeCls} />
          ) : (
            <div className={cn('whitespace-pre-wrap leading-relaxed', minimal && 'text-muted')}>
              {result as ReactNode}
            </div>
          )}
        </div>
      )}
      {error !== undefined && (
        <div>
          <div className="mb-1 text-xs text-muted">错误</div>
          <div role="alert" className={cn('whitespace-pre-wrap', minimal ? 'text-danger/80' : 'text-danger')}>
            {error}
          </div>
        </div>
      )}
    </div>
  );

  if (!hasBody) {
    return (
      <div
        className={cn(
          'flex items-center gap-2',
          minimal ? 'px-1 py-1 text-xs text-muted' : 'glass rounded-xl px-3 py-2',
          className,
        )}
      >
        {header}
      </div>
    );
  }

  return (
    <BaseCollapsible.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      className={cn(minimal ? 'rounded-lg' : 'glass rounded-xl', 'overflow-hidden', className)}
    >
      <BaseCollapsible.Trigger
        className={cn(
          'focus-ring group flex w-full items-center gap-2 text-left transition-colors',
          minimal ? 'rounded-md px-1 py-1 text-xs text-muted hover:bg-hover hover:text-fg' : 'px-3 py-2',
        )}
      >
        {header}
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
        {body}
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}

export interface ToolCallGroupItem {
  id?: string;
  name: string;
  status?: ToolCallStatus;
  args?: unknown;
  result?: unknown;
  error?: ReactNode;
  duration?: number;
  argsLang?: string;
  resultLang?: string;
}

export interface ToolCallGroupProps {
  items: ToolCallGroupItem[];
  /** 与 ToolCall 一致：card 带玻璃背景，minimal 无背景边框 */
  variant?: ToolCallVariant;
  /** 默认收起，点击展开查看每个工具调用 */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 覆盖分组标题，默认 “N 个工具调用” */
  label?: ReactNode;
  className?: string;
}

/** 多个相邻的工具调用：合并为一行摘要，可折叠展开 */
export function ToolCallGroup({
  items,
  variant = 'card',
  defaultOpen = false,
  open,
  onOpenChange,
  label,
  className,
}: ToolCallGroupProps) {
  if (items.length === 0) return null;
  const minimal = variant === 'minimal';
  const statuses = items.map((item) => item.status ?? 'pending');
  const running = statuses.filter((s) => s === 'running').length;
  const failed = statuses.filter((s) => s === 'error').length;
  const pending = statuses.filter((s) => s === 'pending').length;
  const completed = statuses.filter((s) => s === 'success').length;

  let SummaryIcon = CheckCircle2;
  let summaryCls = minimal ? 'text-success/75' : 'text-success';
  let summary = `${completed} 个已完成`;
  let spin = false;
  if (running > 0) {
    SummaryIcon = LoaderCircle;
    summaryCls = minimal ? 'text-primary/70' : 'text-primary';
    summary = `${running} 个运行中`;
    spin = true;
  } else if (failed > 0) {
    SummaryIcon = CircleAlert;
    summaryCls = minimal ? 'text-danger/80' : 'text-danger';
    summary = `${failed} 个失败`;
  } else if (pending > 0) {
    SummaryIcon = Clock;
    summaryCls = 'text-muted';
    summary = `${pending} 个等待中`;
  }

  const title = label ?? `${items.length} 个工具调用`;

  const header = minimal ? (
    <>
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <Wrench
          aria-hidden
          className="size-4 text-muted transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0"
        />
        <ChevronRight
          aria-hidden
          className="absolute size-4 opacity-0 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[panel-open]:rotate-90"
        />
      </span>
      <span className="min-w-0 truncate text-xs">{title}</span>
      <span className={cn('flex shrink-0 items-center', summaryCls)} aria-live="polite">
        <SummaryIcon aria-hidden className={cn('size-3.5', spin && 'animate-spin motion-reduce:animate-none')} />
        <span className="sr-only">{summary}</span>
      </span>
    </>
  ) : (
    <>
      <Wrench aria-hidden className="size-4 shrink-0 text-muted" />
      <span className="min-w-0 flex-1 truncate font-mono text-[13px] font-medium">{title}</span>
      <span className={cn('flex shrink-0 items-center gap-1 text-xs', summaryCls)} aria-live="polite">
        <SummaryIcon aria-hidden className={cn('size-3.5', spin && 'animate-spin motion-reduce:animate-none')} />
        {summary}
      </span>
      <ChevronDown
        aria-hidden
        className="size-4 shrink-0 text-muted transition-transform duration-200 group-data-[panel-open]:rotate-180"
      />
    </>
  );

  return (
    <BaseCollapsible.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      className={cn(minimal ? 'rounded-lg' : 'glass rounded-xl', 'overflow-hidden', className)}
    >
      <BaseCollapsible.Trigger
        className={cn(
          'focus-ring group flex w-full items-center gap-2 text-left transition-colors',
          minimal ? 'rounded-md px-1 py-1 text-xs text-muted hover:bg-hover hover:text-fg' : 'px-3 py-2',
        )}
      >
        {header}
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
        <div
          className={cn(
            minimal
              ? 'ml-3 space-y-0.5 border-l border-line py-1 pl-3 pr-1'
              : 'space-y-1 border-t border-line px-2 py-2',
          )}
        >
          {items.map(({ id, ...item }, i) => (
            <ToolCall key={id ?? `${item.name}-${i}`} variant="minimal" {...item} />
          ))}
        </div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
