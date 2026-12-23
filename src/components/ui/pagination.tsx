import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/cn';
import { Select } from './select';

export interface PaginationProps {
  /** 当前页，从 1 开始 */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** 每页条数；与 onPageSizeChange 一起提供时，显示“每页条数”选择器 */
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  /** 设为 false 关闭每页条数选择器（即使提供了 onPageSizeChange） */
  showSizeChanger?: boolean;
  /** 总条数，提供后在左侧显示“共 N 条” */
  total?: number;
  className?: string;
}

function range(page: number, count: number): (number | '…')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const s = new Set([1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count));
  const sorted = [...s].sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((n, i) => {
    if (i && n - sorted[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  showSizeChanger = true,
  total,
  className,
}: PaginationProps) {
  const btn =
    'focus-ring flex size-(--control-sm) items-center justify-center rounded-md text-[13px] tabular-nums transition-[background-color,color] disabled:pointer-events-none disabled:opacity-40';
  const showSize = showSizeChanger && onPageSizeChange !== undefined && pageSize !== undefined;
  const sizes = showSize ? [...new Set([...pageSizeOptions, pageSize])].sort((a, b) => a - b) : [];

  return (
    <nav aria-label="分页" className={cn('flex flex-wrap items-center gap-x-4 gap-y-2', className)}>
      {total !== undefined && <span className="text-[13px] text-muted tabular-nums">共 {total} 条</span>}
      {showSize && (
        <Select
          aria-label="每页条数"
          className="h-7 w-[104px] text-xs"
          value={String(pageSize)}
          onValueChange={(v) => v && onPageSizeChange?.(Number(v))}
          options={sizes.map((n) => ({ value: String(n), label: `${n} 条/页` }))}
        />
      )}
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={cn(btn, 'text-muted hover:bg-hover hover:text-fg')}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="上一页"
        >
          <ChevronLeft className="size-4" />
        </button>
        {range(page, pageCount).map((n, i) =>
          n === '…' ? (
            <span key={`e${i}`} className="flex size-(--control-sm) items-center justify-center text-muted">
              …
            </span>
          ) : (
            <button
              type="button"
              key={n}
              aria-current={n === page ? 'page' : undefined}
              onClick={() => onPageChange(n)}
              className={cn(btn, n === page ? 'glass-strong font-medium' : 'text-muted hover:bg-hover hover:text-fg')}
            >
              {n}
            </button>
          ),
        )}
        <button
          type="button"
          className={cn(btn, 'text-muted hover:bg-hover hover:text-fg')}
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          aria-label="下一页"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
}
