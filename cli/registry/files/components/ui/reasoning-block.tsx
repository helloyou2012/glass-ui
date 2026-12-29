import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { Brain, ChevronDown, ChevronRight } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export type ReasoningBlockVariant = 'card' | 'minimal';

export interface ReasoningBlockProps {
  children: ReactNode;
  /** 折叠时的标题，默认“思考过程” */
  label?: ReactNode;
  /** 思考用时（秒）；streaming 时显示“思考中…” */
  duration?: number;
  /** 流式思考中自动展开，思考完成后自动收起 */
  streaming?: boolean;
  /** card：带玻璃背景与边框；minimal：无背景无边框，浅色文字，悬停图标切换为展开箭头 */
  variant?: ReasoningBlockVariant;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** 推理模型思考过程的折叠面板，可展示用时或流式状态 */
export function ReasoningBlock({
  children,
  label = '思考过程',
  duration,
  streaming = false,
  variant = 'card',
  defaultOpen = false,
  open,
  onOpenChange,
  className,
}: ReasoningBlockProps) {
  const minimal = variant === 'minimal';
  const controlled = open !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen || streaming);
  const prevStreaming = useRef(streaming);

  // streaming 开始自动展开，结束自动收起；受控时交给外部 open
  useEffect(() => {
    if (prevStreaming.current === streaming) return;
    prevStreaming.current = streaming;
    if (!controlled) setInnerOpen(streaming);
  }, [streaming, controlled]);

  const title = streaming ? '思考中…' : duration !== undefined ? `${label} · 用时 ${duration} 秒` : label;

  return (
    <BaseCollapsible.Root
      open={controlled ? open : innerOpen}
      onOpenChange={(next) => {
        if (!controlled) setInnerOpen(next);
        onOpenChange?.(next);
      }}
      className={cn(minimal ? 'rounded-lg' : 'glass rounded-xl', 'overflow-hidden', className)}
    >
      <BaseCollapsible.Trigger
        className={cn(
          'focus-ring group flex w-full items-center gap-2 text-left text-muted transition-colors hover:text-fg',
          minimal ? 'rounded-md px-1 py-1 text-xs hover:bg-hover' : 'px-3 py-2 text-[13px]',
        )}
      >
        {minimal ? (
          <span className="relative flex size-4 shrink-0 items-center justify-center">
            <Brain
              aria-hidden
              className={cn(
                'size-4 text-muted transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0',
                streaming && 'animate-pulse motion-reduce:animate-none',
              )}
            />
            <ChevronRight
              aria-hidden
              className="absolute size-4 opacity-0 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[panel-open]:rotate-90"
            />
          </span>
        ) : (
          <Brain
            aria-hidden
            className={cn('size-4 shrink-0 text-primary', streaming && 'animate-pulse motion-reduce:animate-none')}
          />
        )}
        <span className="flex-1 truncate">{title}</span>
        {!minimal && (
          <ChevronDown
            aria-hidden
            className="size-4 shrink-0 transition-transform duration-200 group-data-[panel-open]:rotate-180"
          />
        )}
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
        <div
          className={cn(
            'whitespace-pre-wrap leading-relaxed text-muted',
            minimal
              ? 'ml-3 border-l border-line py-1 pl-3 pr-1 text-xs'
              : 'border-t border-line px-3 py-2.5 text-[13px]',
          )}
        >
          {children}
        </div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
