import { Popover as BasePopover } from '@base-ui/react/popover';
import { ArrowDown, ArrowUp, Check, ChevronRight, Inbox, ListFilter, Search, X } from 'lucide-react';
import {
  type CSSProperties,
  Fragment,
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
  useCallback,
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
      'group border-b border-line transition-colors last:border-0 hover:bg-primary/5 data-[selected=true]:bg-primary/10',
      className,
    )}
    {...p}
  />
);
export const TableHead = ({ className, ...p }: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={cn('relative h-9 whitespace-nowrap border-b border-line px-3 font-medium', className)} {...p} />
);
export const TableCell = ({ className, ...p }: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn('h-10 px-3', className)} {...p} />
);

/* ───── 数据表格：搜索 / 列筛选 / 排序 / 选择 / 分页 / 虚拟滚动，以及列宽调整、列固定、行展开、树形 ───── */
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
  /** 列宽（px）。设置了任一列的 width / sticky，或开启 resizable，表格会改为固定列宽布局 */
  width?: number;
  /** 拖拽调整时的最小宽度，默认 80 */
  minWidth?: number;
  /** 固定在左侧 / 右侧，横向滚动时不动。需要同时设置 width（默认 160） */
  sticky?: 'left' | 'right';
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
  /** 表头右侧出现拖拽手柄，可拖动或用 ← → 调整列宽 */
  resizable?: boolean;
  /** 行展开：行首出现展开按钮，展开后在该行下方显示详情（虚拟滚动模式下不支持） */
  renderExpanded?: (row: T) => ReactNode;
  /** 树形表格：返回子行。第一列会出现展开按钮并按层级缩进。搜索只要子孙命中，其祖先行也会保留；排序与分页只作用于顶层行 */
  getSubRows?: (row: T) => T[] | undefined;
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
          'focus-ring relative inline-flex size-5 items-center justify-center rounded transition-colors hover:bg-hover hover:text-fg',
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

const SELECT_W = 40,
  EXPAND_W = 36,
  DEFAULT_W = 160;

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
  resizable,
  renderExpanded,
  getSubRows,
}: DataTableProps<T>) {
  const [pageSize, setPageSize] = useState(initialSize);
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [openCol, setOpenCol] = useState<string | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const detail = !!renderExpanded && !virtual;
  const fixed = !!resizable || columns.some((c) => c.width || c.sticky);
  const width = (c: Column<T>) => widths[c.key] ?? c.width ?? DEFAULT_W;
  const text = useCallback(
    (c: Column<T>, r: T) => (c.filterValue ? c.filterValue(r) : String((r as Record<string, unknown>)[c.key] ?? '')),
    [],
  );
  const activeFilters = Object.entries(filters).filter(([, v]) => v && v !== ALL).length + (query ? 1 : 0);

  const options = useMemo(
    () =>
      Object.fromEntries(
        columns
          .filter((c) => c.filter === 'select')
          .map((c) => [c.key, [...new Set(data.map((r) => text(c, r)))].sort()]),
      ),
    [columns, data, text],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (r: T) => {
      if (q && !columns.some((c) => text(c, r).toLowerCase().includes(q))) return false;
      return columns.every((c) => {
        const f = filters[c.key];
        if (!f || f === ALL) return true;
        return c.filter === 'select' ? text(c, r) === f : text(c, r).toLowerCase().includes(f.toLowerCase());
      });
    };
    const keep = (r: T): boolean => match(r) || (getSubRows?.(r) ?? []).some(keep); // 树：子孙命中则保留祖先
    let out = data.filter(keep);
    const col = columns.find((c) => c.key === sort?.key);
    if (col?.sortValue && sort) {
      const f = col.sortValue;
      out = [...out].sort((a, b) => (f(a) > f(b) ? 1 : f(a) < f(b) ? -1 : 0) * (sort.dir === 'asc' ? 1 : -1));
    }
    return out;
  }, [data, columns, sort, filters, query, text, getSubRows]);

  const rh = virtual?.rowHeight ?? 40;
  const pages = virtual ? 1 : Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages - 1);

  // 取出当前要渲染的顶层行，再按展开状态把子行拍平
  const flatten = (list: T[]) => {
    const out: { row: T; level: number; hasKids: boolean }[] = [];
    const walk = (r: T, level: number) => {
      const kids = getSubRows?.(r) ?? [];
      out.push({ row: r, level, hasKids: kids.length > 0 });
      if (kids.length && expanded.has(rowKey(r))) {
        for (const child of kids) walk(child, level + 1);
      }
    };
    for (const row of list) walk(row, 0);
    return out;
  };
  const pageRows = virtual ? rows : rows.slice(cur * pageSize, cur * pageSize + pageSize);
  const flat = flatten(pageRows);
  let start = 0,
    visible = flat;
  if (virtual) {
    start = Math.max(0, Math.floor(scrollTop / rh) - OVERSCAN);
    const end = Math.min(flat.length, Math.ceil((scrollTop + virtual.height) / rh) + OVERSCAN);
    visible = flat.slice(start, end);
  }

  const scopeKeys = pageRows.map(rowKey);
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
    for (const key of scopeKeys) {
      if (on) n.add(key);
      else n.delete(key);
    }
    update(n);
  };
  const toggleExpand = (k: string) =>
    setExpanded((s) => {
      const n = new Set(s);
      n.has(k) ? n.delete(k) : n.add(k);
      return n;
    });
  const cycle = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null));
  const changeSize = (n: number) => {
    setPage(Math.floor((cur * pageSize) / n));
    setPageSize(n);
    onPageSizeChange?.(n);
  };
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

  /* 固定列：左侧偏移 = 选择列 + 展开列 + 前面已固定的列宽；右侧偏移 = 后面已固定的列宽之和 */
  const hasLeft = columns.some((c) => c.sticky === 'left');
  const lead = (selectable ? SELECT_W : 0) + (detail ? EXPAND_W : 0);
  const leftOf = (i: number) =>
    lead +
    columns
      .slice(0, i)
      .filter((c) => c.sticky === 'left')
      .reduce((a, c) => a + width(c), 0);
  const rightOf = (i: number) =>
    columns
      .slice(i + 1)
      .filter((c) => c.sticky === 'right')
      .reduce((a, c) => a + width(c), 0);
  const firstRight = columns.findIndex((c) => c.sticky === 'right');
  const lastLeft = columns.map((c) => c.sticky).lastIndexOf('left');
  const stick = (c: Column<T>, i: number): { className?: string; style?: CSSProperties } => {
    if (!c.sticky) return {};
    const edge =
      c.sticky === 'left'
        ? i === lastLeft
          ? 'border-r border-line'
          : ''
        : i === firstRight
          ? 'border-l border-line'
          : '';
    return {
      className: cn(
        'sticky z-[5] bg-surface group-data-[selected=true]:bg-[color-mix(in_srgb,var(--primary)_10%,var(--surface))] group-hover:bg-[color-mix(in_srgb,var(--primary)_5%,var(--surface))]',
        edge,
      ),
      style: c.sticky === 'left' ? { left: leftOf(i) } : { right: rightOf(i) },
    };
  };
  const leadStick = (offset: number): { className?: string; style?: CSSProperties } =>
    hasLeft ? { className: 'sticky z-[5] bg-surface', style: { left: offset } } : {};
  const total = lead + columns.reduce((a, c) => a + width(c), 0);

  const startResize = (c: Column<T>, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const x0 = e.clientX,
      w0 = width(c),
      min = c.minWidth ?? 80;
    const mv = (ev: PointerEvent) => setWidths((w) => ({ ...w, [c.key]: Math.max(min, w0 + ev.clientX - x0) }));
    const up = () => {
      removeEventListener('pointermove', mv);
      removeEventListener('pointerup', up);
    };
    addEventListener('pointermove', mv);
    addEventListener('pointerup', up);
  };
  const keyResize = (c: Column<T>, e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const step = (e.shiftKey ? 40 : 10) * (e.key === 'ArrowLeft' ? -1 : 1);
    setWidths((w) => ({ ...w, [c.key]: Math.max(c.minWidth ?? 80, width(c) + step) }));
  };

  const headRow = (
    <tr>
      {selectable && (
        <TableHead className={cn('w-10', leadStick(0).className)} style={leadStick(0).style}>
          <Checkbox checked={allOn} onCheckedChange={toggleAll} aria-label="全选" />
        </TableHead>
      )}
      {detail && (
        <TableHead
          className={cn('w-9 px-1', leadStick(selectable ? SELECT_W : 0).className)}
          style={leadStick(selectable ? SELECT_W : 0).style}
        >
          <span className="sr-only">展开</span>
        </TableHead>
      )}
      {columns.map((c, i) => {
        const st = stick(c, i);
        return (
          <TableHead
            key={c.key}
            aria-sort={
              c.sortValue ? (sort?.key !== c.key ? 'none' : sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
            }
            className={cn(c.align === 'right' && 'text-right', st.className)}
            style={st.style}
          >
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
                      <ArrowUp className="size-3 text-primary" />
                    ) : (
                      <ArrowDown className="size-3 text-primary" />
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
            {resizable && (
              /* biome-ignore lint/a11y/useSemanticElements: a vertical separator is the correct role for a column resize handle */
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label={`调整${label(c.header, c.key)}列宽`}
                aria-valuenow={width(c)}
                aria-valuemin={c.minWidth ?? 80}
                tabIndex={0}
                onPointerDown={(e) => startResize(c, e)}
                onKeyDown={(e) => keyResize(c, e)}
                className="focus-ring absolute -right-1 top-0 z-10 h-full w-2 cursor-col-resize touch-none after:absolute after:inset-y-2 after:left-1/2 after:w-px after:bg-line hover:after:bg-primary focus-visible:after:bg-primary"
              />
            )}
          </TableHead>
        );
      })}
    </tr>
  );

  const colSpan = columns.length + (selectable ? 1 : 0) + (detail ? 1 : 0);
  const renderRow = ({ row, level, hasKids }: { row: T; level: number; hasKids: boolean }, i: number) => {
    const k = rowKey(row);
    const open = expanded.has(k);
    return (
      <Fragment key={k}>
        <TableRow
          data-selected={selected.has(k)}
          aria-rowindex={start + i + 2}
          style={virtual ? { height: rh } : undefined}
        >
          {selectable && (
            <TableCell className={leadStick(0).className} style={leadStick(0).style}>
              <Checkbox checked={selected.has(k)} onCheckedChange={(v) => toggle(k, v)} aria-label="选择行" />
            </TableCell>
          )}
          {detail && (
            <TableCell
              className={cn('px-1', leadStick(selectable ? SELECT_W : 0).className)}
              style={leadStick(selectable ? SELECT_W : 0).style}
            >
              <button
                type="button"
                aria-expanded={open}
                aria-label={open ? '收起详情' : '展开详情'}
                onClick={() => toggleExpand(k)}
                className="focus-ring rounded p-1 text-muted hover:text-fg"
              >
                <ChevronRight className={cn('size-4 transition-transform', open && 'rotate-90')} />
              </button>
            </TableCell>
          )}
          {columns.map((c, ci) => {
            const st = stick(c, ci);
            const content = c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.key] ?? '');
            return (
              <TableCell
                key={c.key}
                className={cn(c.align === 'right' && 'text-right tabular-nums', st.className)}
                style={st.style}
              >
                {getSubRows && ci === 0 ? (
                  <div className="flex items-center gap-1" style={{ paddingLeft: level * 16 }}>
                    {hasKids ? (
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={open ? '收起子行' : '展开子行'}
                        onClick={() => toggleExpand(k)}
                        className="focus-ring rounded p-0.5 text-muted hover:text-fg"
                      >
                        <ChevronRight className={cn('size-4 transition-transform', open && 'rotate-90')} />
                      </button>
                    ) : (
                      <span className="size-5 shrink-0" />
                    )}
                    {content}
                  </div>
                ) : (
                  content
                )}
              </TableCell>
            );
          })}
        </TableRow>
        {detail && open && (
          <tr data-testid="detail-row" className="border-b border-line bg-glass last:border-0">
            <td colSpan={colSpan} className="p-4">
              {renderExpanded?.(row)}
            </td>
          </tr>
        )}
      </Fragment>
    );
  };

  const showToolbar = !!searchable || !!toolbar || activeFilters > 0;
  const colgroup = fixed && (
    <colgroup>
      {selectable && <col style={{ width: SELECT_W }} />}
      {detail && <col style={{ width: EXPAND_W }} />}
      {columns.map((c) => (
        <col key={c.key} style={{ width: width(c) }} />
      ))}
    </colgroup>
  );
  const tableStyle: CSSProperties | undefined = fixed ? { tableLayout: 'fixed', minWidth: total } : undefined;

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
          <table className="w-full text-left text-[13px]" style={tableStyle} aria-rowcount={flat.length + 1}>
            {colgroup}
            <thead className="sticky top-0 z-10 bg-surface text-xs text-muted">{headRow}</thead>
            <tbody>
              {start > 0 && (
                <tr aria-hidden style={{ height: start * rh }}>
                  <td colSpan={colSpan} />
                </tr>
              )}
              {visible.map(renderRow)}
              {start + visible.length < flat.length && (
                <tr aria-hidden style={{ height: (flat.length - start - visible.length) * rh }}>
                  <td colSpan={colSpan} />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <Table style={tableStyle}>
          {colgroup}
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
