import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { CheckCircle2, ChevronDown, ChevronRight, Circle, ListTodo, LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type TaskPlanStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPlanVariant = 'card' | 'minimal';

export interface TaskPlanItem {
  id: string;
  title: ReactNode;
  status: TaskPlanStatus;
  description?: ReactNode;
}

export interface TaskPlanProps {
  items: TaskPlanItem[];
  /** 标题，默认“任务计划” */
  title?: ReactNode;
  /** card：带玻璃背景与边框；minimal：无背景无边框，浅色文字，悬停图标切换为展开箭头 */
  variant?: TaskPlanVariant;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const statusMeta = {
  pending: { label: '待办', Icon: Circle, cls: 'text-muted/60', spin: false },
  in_progress: { label: '进行中', Icon: LoaderCircle, cls: 'text-primary', spin: true },
  completed: { label: '已完成', Icon: CheckCircle2, cls: 'text-success', spin: false },
} as const;

/** AI 任务计划：按状态展示步骤列表与完成进度，可折叠 */
export function TaskPlan({
  items,
  title = '任务计划',
  variant = 'card',
  defaultOpen = true,
  open,
  onOpenChange,
  className,
}: TaskPlanProps) {
  const minimal = variant === 'minimal';
  const total = items.length;
  const done = items.filter((item) => item.status === 'completed').length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const titleText = typeof title === 'string' ? title : '任务计划';

  const header = minimal ? (
    <>
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <ListTodo
          aria-hidden
          className="size-4 text-muted transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0"
        />
        <ChevronRight
          aria-hidden
          className="absolute size-4 opacity-0 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[panel-open]:rotate-90"
        />
      </span>
      <span className="min-w-0 truncate text-xs">{title}</span>
      <span className="shrink-0 text-xs tabular-nums text-muted">
        {done}/{total}
        <span className="sr-only"> 项已完成</span>
      </span>
    </>
  ) : (
    <>
      <ListTodo aria-hidden className="size-4 shrink-0 text-muted" />
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{title}</span>
      <span aria-hidden className="h-1 w-14 shrink-0 overflow-hidden rounded-full bg-fill">
        <span
          className="block h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="shrink-0 text-xs tabular-nums text-muted">
        {done}/{total}
        <span className="sr-only"> 项已完成</span>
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
        <ol
          aria-label={titleText}
          className={cn(
            minimal
              ? 'ml-3 space-y-1.5 border-l border-line py-1 pl-3 pr-1'
              : 'space-y-2 border-t border-line px-3 py-2.5',
          )}
        >
          {items.map((item) => {
            const meta = statusMeta[item.status];
            return (
              <li key={item.id} className="flex gap-2">
                <meta.Icon
                  aria-hidden
                  className={cn(
                    'mt-0.5 size-4 shrink-0',
                    meta.cls,
                    meta.spin && 'animate-spin motion-reduce:animate-none',
                  )}
                />
                <div className="min-w-0 flex-1">
                  <div className={cn('text-[13px] leading-snug', minimal && 'text-xs')}>
                    <span className="sr-only">{meta.label}：</span>
                    <span
                      className={cn(
                        item.status === 'completed' && 'text-muted line-through',
                        item.status === 'in_progress' && 'font-medium text-fg',
                        item.status === 'pending' && 'text-muted',
                      )}
                    >
                      {item.title}
                    </span>
                  </div>
                  {item.description && (
                    <div className={cn('mt-0.5 text-xs leading-snug text-muted', minimal && 'text-muted/80')}>
                      {item.description}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
