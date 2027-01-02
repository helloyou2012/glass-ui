import { ChevronDown } from 'lucide-react';
import { type ComponentProps, createContext, type ReactElement, type ReactNode, useId, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from './button';
import { Tooltip } from './tooltip';

/** 所在内容还在生成中：复制、下载等操作暂时禁用 */
export const BlockPending = createContext(false);

/** header 里的纯图标操作按钮，带 tooltip */
export function BlockAction({ label, ...p }: ComponentProps<typeof Button> & { label: string; icon: ReactElement }) {
  return (
    <Tooltip content={label}>
      <Button variant="ghost" size="sm" aria-label={label} {...p} />
    </Tooltip>
  );
}

export interface MarkdownBlockProps {
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** 代码、图表、表格共用的外壳：左标题、右操作区，内容可收起 */
export function MarkdownBlock({ title, actions, children, className }: MarkdownBlockProps) {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <figure className={cn('gl-block overflow-hidden rounded-xl border border-line', className)}>
      <figcaption className="flex items-center gap-2 bg-fill py-1 pr-1.5 pl-3">
        <span className="min-w-0 flex-1 truncate text-xs font-medium text-muted">{title}</span>
        <div className="flex items-center gap-0.5">
          {actions}
          <BlockAction
            label={open ? '收起' : '展开'}
            aria-expanded={open}
            aria-controls={id}
            icon={<ChevronDown className={cn('size-3.5 transition-transform', !open && '-rotate-90')} />}
            onClick={() => setOpen((v) => !v)}
          />
        </div>
      </figcaption>
      {/* 收起时只隐藏不卸载，表格复制和图表状态仍然可用 */}
      <div id={id} hidden={!open} className="border-t border-line">
        {children}
      </div>
    </figure>
  );
}
