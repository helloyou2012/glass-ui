import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { Input } from './input';

export interface SearchPage<T> {
  items: T[];
  total: number;
  /** 下一页游标；没有则已到底 */
  next?: number;
}

export interface SearchListProps<T> {
  /** 本地数据。数据在服务端时改传 load */
  items?: T[];
  /** 服务端检索与分页；筛选条件变化时换 key 重新加载 */
  load?: (keyword: string, cursor: number) => Promise<SearchPage<T>>;
  getKey: (item: T) => string | number;
  /** 本地数据模式下用于匹配关键词的文本 */
  getText?: (item: T) => string;
  children: (item: T, keyword: string) => ReactNode;
  label: string;
  /** 本地数据模式下每批渲染数量 */
  pageSize?: number;
  className?: string;
}

/** 可搜索的长列表：本地分批渲染或服务端分页，滚动到底自动加载 */
export function SearchList<T>(props: SearchListProps<T>) {
  const { items, load, getKey, getText, children, label, pageSize = 50, className } = props;
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [page, setPage] = useState<SearchPage<T>>({ items: [], total: 0 });
  const [state, setState] = useState<'idle' | 'loading' | 'error'>(load ? 'loading' : 'idle');
  const keyword = query.trim().toLowerCase();
  const loader = useRef(load);
  loader.current = load;
  // 序号用来丢弃过期请求的结果
  const seq = useRef(0);
  const remote = !!load;

  const fetchPage = useCallback(async (kw: string, cursor: number) => {
    const id = ++seq.current;
    setState('loading');
    try {
      const res = await loader.current?.(kw, cursor);
      if (!res || id !== seq.current) return;
      setPage((old) => ({ ...res, items: cursor ? [...old.items, ...res.items] : res.items }));
      setState('idle');
    } catch {
      if (id === seq.current) setState('error');
    }
  }, []);

  useEffect(() => {
    if (!remote) return;
    setState('loading');
    setPage({ items: [], total: 0 });
    const timer = setTimeout(() => void fetchPage(keyword, 0), 200);
    return () => {
      clearTimeout(timer);
      seq.current++;
    };
  }, [remote, keyword, fetchPage]);

  const local = !keyword ? (items ?? []) : (items ?? []).filter((i) => getText?.(i).toLowerCase().includes(keyword));
  const shown = remote ? page.items : local.slice(0, limit);
  const total = remote ? page.total : local.length;
  const hasMore = remote ? page.next !== undefined : limit < local.length;
  const more = () => {
    if (!remote) setLimit((n) => n + pageSize);
    else if (state === 'idle' && page.next !== undefined) void fetchPage(keyword, page.next);
  };

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <Input
        aria-label={`搜索${label}`}
        placeholder={`搜索${label}`}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(pageSize);
        }}
      />
      <ul
        aria-label={label}
        aria-busy={state === 'loading'}
        className={cn('max-h-72 overflow-y-auto', className)}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (hasMore && el.scrollHeight - el.scrollTop - el.clientHeight < 40) more();
        }}
      >
        {shown.map((item) => (
          <li key={getKey(item)}>{children(item, keyword)}</li>
        ))}
      </ul>
      {state === 'loading' && <p className="text-center text-xs text-muted">加载中…</p>}
      {state === 'error' && (
        <button
          type="button"
          className="focus-ring rounded text-xs text-danger"
          onClick={() => void fetchPage(keyword, page.items.length ? (page.next ?? 0) : 0)}
        >
          加载失败，点击重试
        </button>
      )}
      {state === 'idle' && hasMore && (
        <button type="button" className="focus-ring rounded text-xs text-primary" onClick={more}>
          加载更多（{total - shown.length}）
        </button>
      )}
      {state === 'idle' && !total && <p className="py-4 text-center text-xs text-muted">没有结果</p>}
    </div>
  );
}
