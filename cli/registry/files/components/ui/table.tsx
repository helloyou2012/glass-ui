import { Popover as BasePopover } from '@base-ui/react/popover';
import { ArrowDown, ArrowUp, Check, Inbox, ListFilter, Search, X } from 'lucide-react';
import {
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
  useMemo,
  useState,
} from 'react';
import { cn } from '../../lib/cn';
import { itemCls, popupCls } from '../../lib/styles';
import { Button } from './button';
import { Checkbox } from './checkbox';
import { Input } from './input';
import { Pagination } from './pagination';

/* ───── 基础表格原语 ───── */
export const Table = ({ className, ...p }: HTMLAttributes<HTMLTableElement>) => (
  <div className="glass overflow-x-auto rounded-xl">
    <table className={cn('w-full text-left text-[13px]', className)} {...p} />
  </div>
);
export const TableHeader = (p: HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className="text-xs text-muted" {...p} />
);
export const TableBody = (p: HTMLAttributes<HTMLTableSectionElement>) => <tbody {...p} />;
export const TableRow = ({ className, ...p }: HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    className={cn(
      'border-b border-line transition-colors last:border-0 hover:bg-primary/5 data-[selected=true]:bg-primary/10',
      className,
    )}
    {...p}
  />
);
export const TableHead = ({ className, ...p }: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={cn('h-9 whitespace-nowrap border-b border-line px-3 font-medium', className)} {...p} />
);
export const TableCell = ({ className, ...p }: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn('h-10 px-3', className)} {...p} />
);

/* ───── 数据表格：搜索 / 列筛选 / 排序 / 选择 / 分页，或虚拟滚动 ───── */
export interface Column<T> {
  key: string;
  header: ReactNode;
  cell?: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  align?: 'left' | 'right';
  /** 列筛选：表头出现筛选图标，点击弹出下拉。text 为包含匹配，select 为从该列的取值里单选 */
  filter?: 'text' | 'select';
  /** 用于搜索、筛选与 select 选项的文本，默认取 row[key] */
  filterValue?: (row: T) => string;
}
export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  /** 初始每页条数（虚拟滚动模式下无效） */
  pageSize?: number;
  /** 每页条数选项，默认 [5, 10, 20, 50] */
  pageSizeOptions?: number[];
  /** 是否显示“每页条数”选择器，默认 true；设为 false 则固定为 pageSize */
  showSizeChanger?: boolean;
  onPageSizeChange?: (size: number) => void;
  onSelectionChange?: (keys: string[]) => void;
  empty?: ReactNode;
  /** 表格上方的搜索框：在所有列的文本中做包含匹配 */
  searchable?: boolean | { placeholder?: string };
  /** 表格上方右侧的自定义操作区（如“新建”按钮） */
  toolbar?: ReactNode;
  /** 虚拟滚动：只渲染可见行，适合上千行。开启后不分页，height 是滚动区高度（px），rowHeight 默认 40 */
  virtual?: { height: number; rowHeight?: number };
}

const ALL = '__all';
const OVERSCAN = 4;
const label = (h: ReactNode, k: string) => (typeof h === 'string' ? h : k);

function ColumnFilter({
  name,
  kind,
  value,
  options,
  open,
  onOpenChange,
  onChange,
}: {
  name: string;
  kind: 'text' | 'select';
  value: string;
  options: string[];
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onChange: (v: string) => void;
}) {
  const active = !!value && value !== ALL;
  return (
    <BasePopover.Root open={open} onOpenChange={onOpenChange}>
      <BasePopover.Trigger
        aria-label={`筛选${name}`}
        data-active={active || undefined}
        className={cn(
          'focus-ring relative inline-flex size-5 items-center justify-center rounded transition-colors hover:bg-hover dark:hover:bg-glass-strong hover:text-fg',
          active ? 'text-primary' : 'text-muted/70',
        )}
      >
        <ListFilter className="size-3.5" />
        {active && <i className="absolute right-0 top-0 size-1.5 rounded-full bg-primary" />}
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={6} align="start" className="z-50">
          <BasePopover.Popup className={cn(popupCls, 'w-56 p-2')}>
            {kind === 'text' ? (
              <div className="flex items-center gap-1.5">
                <Input
                  autoFocus
                  aria-label={`${name}关键词`}
                  placeholder={`${name}包含…`}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onOpenChange(false);
                  }}
                  className="flex-1"
                />
                {value && (
                  <button
                    type="button"
                    aria-label="清除"
                    onClick={() => onChange('')}
                    className="focus-ring rounded p-1 text-muted hover:text-fg"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div role="listbox" aria-label={`${name}选项`} className="max-h-60 overflow-y-auto">
                {[ALL, ...options].map((o) => {
                  const on = (value || ALL) === o;
                  return (
                    <button
                      key={o}
                      type="button"
                      role="option"
                      aria-selected={on}
                      onClick={() => {
                        onChange(o);
                        onOpenChange(false);
                      }}
                      className={cn(itemCls, 'w-full text-left', on && 'text-primary')}
                    >
                      <span className="flex-1 truncate">{o === ALL ? '全部' : o}</span>
                      {on && <Check className="size-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

function cellText<T>(c: Column<T>, r: T) {
  return c.filterValue ? c.filterValue(r) : String((r as Record<string, unknown>)[c.key] ?? '');
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  selectable,
  pageSize: initialSize = 5,
  pageSizeOptions = [5, 10, 20, 50],
  showSizeChanger = true,
  onPageSizeChange,
  onSelectionChange,
  empty,
  searchable,
  toolbar,
  virtual,
}: DataTableProps<T>) {
  const [pageSize, setPageSize] = useState(initialSize);
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [openCol, setOpenCol] = useState<string | null>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const activeFilters = Object.entries(filters).filter(([, v]) => v && v !== ALL).length + (query ? 1 : 0);

  const options = useMemo(
    () =>
      Object.fromEntries(
        columns
          .filter((c) => c.filter === 'select')
          .map((c) => [c.key, [...new Set(data.map((r) => cellText(c, r)))].sort()]),
      ),
    [columns, data],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = data.filter((r) => {
      if (q && !columns.some((c) => cellText(c, r).toLowerCase().includes(q))) return false;
      return columns.every((c) => {
        const f = filters[c.key];
        if (!f || f === ALL) return true;
        return c.filter === 'select' ? cellText(c, r) === f : cellText(c, r).toLowerCase().includes(f.toLowerCase());
      });
    });
    const col = columns.find((c) => c.key === sort?.key);
    if (col?.sortValue && sort) {
      const f = col.sortValue;
      out = [...out].sort((a, b) => (f(a) > f(b) ? 1 : f(a) < f(b) ? -1 : 0) * (sort.dir === 'asc' ? 1 : -1));
    }
    return out;
  }, [data, columns, sort, filters, query]);

  const rh = virtual?.rowHeight ?? 40;
  const pages = virtual ? 1 : Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages - 1);
  let visible = rows,
    start = 0;
  if (virtual) {
    start = Math.max(0, Math.floor(scrollTop / rh) - OVERSCAN);
    const end = Math.min(rows.length, Math.ceil((scrollTop + virtual.height) / rh) + OVERSCAN);
    visible = rows.slice(start, end);
  } else visible = rows.slice(cur * pageSize, cur * pageSize + pageSize);

  const scopeKeys = (virtual ? rows : visible).map(rowKey);
  const allOn = scopeKeys.length > 0 && scopeKeys.every((k) => selected.has(k));

  const update = (next: Set<string>) => {
    setSelected(next);
    onSelectionChange?.([...next]);
  };
  const toggle = (k: string, on: boolean) => {
    const n = new Set(selected);
    on ? n.add(k) : n.delete(k);
    update(n);
  };
  const toggleAll = (on: boolean) => {
    const n = new Set(selected);
    scopeKeys.forEach((k) => {
      if (on) n.add(k);
      else n.delete(k);
    });
    update(n);
  };
  const cycle = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null));
  const changeSize = (n: number) => {
    setPage(Math.floor((cur * pageSize) / n));
    setPageSize(n);
    onPageSizeChange?.(n);
  }; // 保持当前页第一行仍在视野内
  const reset = () => {
    setPage(0);
    setScrollTop(0);
  };
  const setFilter = (key: string, v: string) => {
    setFilters((f) => ({ ...f, [key]: v }));
    reset();
  };
  const clearAll = () => {
    setFilters({});
    setQuery('');
    reset();
  };

  const headRow = (
    <tr>
      {selectable && (
        <TableHead className="w-10">
          <Checkbox checked={allOn} onCheckedChange={toggleAll} aria-label="全选" />
        </TableHead>
      )}
      {columns.map((c) => {
        const sortDir: 'ascending' | 'descending' | 'none' | undefined = c.sortValue
          ? sort?.key === c.key
            ? sort.dir === 'asc'
              ? 'ascending'
              : 'descending'
            : 'none'
          : undefined;
        return (
          <TableHead key={c.key} aria-sort={sortDir} className={c.align === 'right' ? 'text-right' : undefined}>
            <div className={cn('inline-flex items-center gap-0.5', c.align === 'right' && 'flex-row-reverse')}>
              {c.sortValue ? (
                <button
                  type="button"
                  onClick={() => cycle(c.key)}
                  className="focus-ring inline-flex items-center gap-1 rounded hover:text-fg"
                >
                  {c.header}
                  {sort?.key === c.key &&
                    (sort.dir === 'asc' ? (
                      <ArrowUp className="size-3 text-primary" aria-hidden />
                    ) : (
                      <ArrowDown className="size-3 text-primary" aria-hidden />
                    ))}
                </button>
              ) : (
                c.header
              )}
              {c.filter && (
                <ColumnFilter
                  name={label(c.header, c.key)}
                  kind={c.filter}
                  value={filters[c.key] ?? ''}
                  options={options[c.key] ?? []}
                  open={openCol === c.key}
                  onOpenChange={(o) => setOpenCol(o ? c.key : null)}
                  onChange={(v) => setFilter(c.key, v)}
                />
              )}
            </div>
          </TableHead>
        );
      })}
    </tr>
  );

  const renderRow = (row: T, i: number) => {
    const k = rowKey(row);
    return (
      <TableRow
        key={k}
        data-selected={selected.has(k)}
        aria-rowindex={start + i + 2}
        style={virtual ? { height: rh } : undefined}
      >
        {selectable && (
          <TableCell>
            <Checkbox checked={selected.has(k)} onCheckedChange={(v) => toggle(k, v)} aria-label="选择行" />
          </TableCell>
        )}
        {columns.map((c) => (
          <TableCell key={c.key} className={c.align === 'right' ? 'text-right tabular-nums' : undefined}>
            {c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.key] ?? '')}
          </TableCell>
        ))}
      </TableRow>
    );
  };

  const colSpan = columns.length + (selectable ? 1 : 0);
  const showToolbar = !!searchable || !!toolbar || activeFilters > 0;

  return (
    <div className="w-full">
      {showToolbar && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {searchable && (
            <Input
              icon={<Search />}
              aria-label="搜索表格"
              type="search"
              placeholder={typeof searchable === 'object' ? (searchable.placeholder ?? '搜索…') : '搜索…'}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                reset();
              }}
              className="w-full max-w-64"
            />
          )}
          {activeFilters > 0 && (
            <Button size="sm" variant="ghost" icon={<X className="size-3.5" />} onClick={clearAll}>
              清除筛选（{activeFilters}）
            </Button>
          )}
          {toolbar && <div className="ml-auto flex items-center gap-2">{toolbar}</div>}
        </div>
      )}
      {virtual ? (
        <div
          className="glass overflow-auto rounded-xl"
          style={{ height: virtual.height }}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          data-testid="virtual-scroll"
        >
          <table className="w-full text-left text-[13px]" aria-rowcount={rows.length + 1}>
            <thead className="sticky top-0 z-10 bg-surface text-xs text-muted">{headRow}</thead>
            <tbody>
              {start > 0 && (
                <tr aria-hidden style={{ height: start * rh }}>
                  <td colSpan={colSpan} />
                </tr>
              )}
              {visible.map(renderRow)}
              {start + visible.length < rows.length && (
                <tr aria-hidden style={{ height: (rows.length - start - visible.length) * rh }}>
                  <td colSpan={colSpan} />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <Table>
          <TableHeader>{headRow}</TableHeader>
          <TableBody>{visible.map(renderRow)}</TableBody>
        </Table>
      )}
      {rows.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-10 text-muted">
          <Inbox className="size-5" />
          {empty ?? '暂无数据'}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted">
        <span>
          {selectable ? `已选 ${selected.size} 项 · ` : ''}共 {rows.length} 条
          {rows.length !== data.length ? `（筛选自 ${data.length} 条）` : ''}
        </span>
        {!virtual && (
          <Pagination
            page={cur + 1}
            pageCount={pages}
            onPageChange={(p) => setPage(p - 1)}
            pageSize={pageSize}
            onPageSizeChange={changeSize}
            pageSizeOptions={pageSizeOptions}
            showSizeChanger={showSizeChanger}
          />
        )}
      </div>
    </div>
  );
}
