import { PreviewCard as BasePreviewCard } from '@base-ui/react/preview-card';
import { Quote } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { cn } from '../../lib/cn';
import { popupCls } from '../../lib/styles';

export interface CitationItem {
  id: string;
  title: string;
  url?: string;
  /** 来源站点或文档名 */
  source?: string;
  /** 摘要，在悬停弹出的详细列表里显示 */
  snippet?: string;
  /** 网站 logo 图片地址；缺省或加载失败时显示来源首字母 */
  logo?: string;
}

export interface CitationListProps {
  items: CitationItem[];
  title?: ReactNode;
  /** 传了就渲染为按钮并回调；否则有 url 时渲染为外链 */
  onSelect?: (item: CitationItem) => void;
  /** 触发器中最多展示几个 logo，超出显示 +N */
  maxIcons?: number;
  className?: string;
}

function hostOf(url?: string) {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

function CitationLogo({ item, className }: { item: CitationItem; className?: string }) {
  const [failed, setFailed] = useState(false);
  const label = item.source ?? item.title;
  return (
    <span
      className={cn(
        'relative flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-solid text-[10px] font-medium text-primary-fg',
        className,
      )}
    >
      {item.logo && !failed ? (
        <img src={item.logo} alt="" className="size-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <span aria-hidden>{label.slice(0, 1).toUpperCase()}</span>
      )}
    </span>
  );
}

/** AI 回答的引用来源：圆形网站 logo 紧挨着展示并显示数量，悬停弹出详细列表 */
export function CitationList({ items, title = '引用来源', onSelect, maxIcons = 4, className }: CitationListProps) {
  if (items.length === 0) return null;
  const visible = items.slice(0, maxIcons);
  const rest = items.length - visible.length;

  const trigger = (
    <button
      type="button"
      aria-label={`${typeof title === 'string' ? title : '引用来源'}：${items.length} 个来源`}
      className="focus-ring inline-flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-2 text-xs text-muted transition-colors hover:bg-hover hover:text-fg"
    >
      <span className="flex -space-x-1.5">
        {visible.map((item) => (
          <CitationLogo key={item.id} item={item} />
        ))}
        {rest > 0 && (
          <span className="relative flex size-5 shrink-0 items-center justify-center rounded-full bg-surface text-[10px] font-medium text-muted">
            +{rest}
          </span>
        )}
      </span>
      <span>{items.length} 个来源</span>
    </button>
  );

  return (
    <BasePreviewCard.Root>
      <BasePreviewCard.Trigger render={trigger} delay={150} closeDelay={150} />
      <BasePreviewCard.Portal>
        <BasePreviewCard.Positioner sideOffset={8} className="z-50">
          <BasePreviewCard.Popup className={cn(popupCls, 'w-80 max-w-[calc(100vw-2rem)] p-2', className)}>
            <div className="flex items-center gap-1.5 px-2 pb-1 pt-1.5 text-xs font-medium text-muted">
              <Quote aria-hidden className="size-3.5" />
              {title}
            </div>
            <ul className="max-h-72 space-y-0.5 overflow-y-auto">
              {items.map((item, i) => {
                const sourceLabel = item.source ?? hostOf(item.url);
                const content = (
                  <>
                    <CitationLogo item={item} className="size-6 text-[11px]" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-1.5 text-[13px] font-medium">
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-primary/80">{i + 1}</span>
                        <span className="truncate">{item.title}</span>
                      </span>
                      {sourceLabel && <span className="mt-0.5 block truncate text-xs text-muted">{sourceLabel}</span>}
                      {item.snippet && (
                        <span className="mt-1 line-clamp-2 block text-xs text-muted">{item.snippet}</span>
                      )}
                    </span>
                  </>
                );
                const rowCls = 'flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left';
                return (
                  <li key={item.id}>
                    {onSelect ? (
                      <button
                        type="button"
                        onClick={() => onSelect(item)}
                        className={cn('focus-ring', rowCls, 'transition-colors hover:bg-hover')}
                      >
                        {content}
                      </button>
                    ) : item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className={cn('focus-ring', rowCls, 'transition-colors hover:bg-hover')}
                      >
                        {content}
                      </a>
                    ) : (
                      <div className={rowCls}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </BasePreviewCard.Popup>
        </BasePreviewCard.Positioner>
      </BasePreviewCard.Portal>
    </BasePreviewCard.Root>
  );
}
