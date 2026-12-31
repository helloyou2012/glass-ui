import { type ReactNode, useState } from 'react';
import { cn } from '../../lib/cn';
import { Input } from './input';

export interface SearchListProps<T> {
  items: T[];
  getKey: (item: T) => string | number;
  /** 返回用于匹配关键词的文本 */
  getText: (item: T) => string;
  children: (item: T, keyword: string) => ReactNode;
  label: string;
  /** 每批渲染数量，滚动到底自动追加 */
  pageSize?: number;
  className?: string;
}

/** 可搜索的长列表：分批渲染，适合成员、历史记录、文件等 */
export function SearchList<T>({
  items,
  getKey,
  getText,
  children,
  label,
  pageSize = 50,
  className,
}: SearchListProps<T>) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const keyword = query.trim().toLowerCase();
  const found = keyword ? items.filter((i) => getText(i).toLowerCase().includes(keyword)) : items;
  const more = () => setLimit((n) => n + pageSize);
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
        className={cn('max-h-72 overflow-y-auto', className)}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (limit < found.length && el.scrollHeight - el.scrollTop - el.clientHeight < 40) more();
        }}
      >
        {found.slice(0, limit).map((item) => (
          <li key={getKey(item)}>{children(item, keyword)}</li>
        ))}
      </ul>
      {limit < found.length && (
        <button type="button" className="focus-ring rounded text-xs text-primary" onClick={more}>
          加载更多（{found.length - limit}）
        </button>
      )}
      {!found.length && <p className="py-4 text-center text-xs text-muted">没有结果</p>}
    </div>
  );
}
