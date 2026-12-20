import { useState } from 'react';
import { Pagination, Switch } from '../components/ui';
import { DocPage } from './DocPage';

export default function PaginationDoc() {
  const [p, setP] = useState(5);
  const [size, setSize] = useState(10);
  const [showSize, setShowSize] = useState(true);
  const total = 487;
  const pageCount = Math.ceil(total / size);
  const [q, setQ] = useState(2);
  return (
    <DocPage
      title="Pagination"
      description="页码导航，页数多时自动用省略号折叠，页码从 1 开始。提供 pageSize 与 onPageSizeChange 后会出现“每页条数”选择器，用 showSizeChanger={false} 可以关闭。DataTable 的分页就是它。"
      demo={
        <div className="flex w-full flex-col gap-5">
          <Switch label="显示每页条数选择器（showSizeChanger）" checked={showSize} onCheckedChange={setShowSize} />
          <Pagination
            page={Math.min(p, pageCount)}
            pageCount={pageCount}
            onPageChange={setP}
            pageSize={size}
            onPageSizeChange={(n) => {
              setSize(n);
              setP(1);
            }}
            showSizeChanger={showSize}
            total={total}
          />
          <div className="text-xs text-muted">基础用法（没有选择器）</div>
          <Pagination page={q} pageCount={4} onPageChange={setQ} />
        </div>
      }
      demoCode={`const [p, setP] = useState(5);
const [size, setSize] = useState(10);
const [showSize, setShowSize] = useState(true);
const [q, setQ] = useState(2);
const total = 487;
const pageCount = Math.ceil(total / size);

<div className="flex w-full flex-col gap-5">
  <Switch label="显示每页条数选择器（showSizeChanger）" checked={showSize} onCheckedChange={setShowSize} />
  <Pagination
    page={Math.min(p, pageCount)}
    pageCount={pageCount}
    onPageChange={setP}
    pageSize={size}
    onPageSizeChange={(n) => {
      setSize(n);
      setP(1);
    }}
    showSizeChanger={showSize}
    total={total}
  />
  <div className="text-xs text-muted">基础用法（没有选择器）</div>
  <Pagination page={q} pageCount={4} onPageChange={setQ} />
</div>`}
      code={`const [page, setPage] = useState(1);
const [size, setSize] = useState(10);

<Pagination
  page={page}
  pageCount={Math.ceil(total / size)}
  onPageChange={setPage}
  pageSize={size}
  onPageSizeChange={(n) => { setSize(n); setPage(1); }}
  pageSizeOptions={[10, 20, 50, 100]}
  total={total}
/>

// 关闭每页条数选择器
<Pagination … showSizeChanger={false} />

// 只要页码，不要选择器：不传 onPageSizeChange 即可
<Pagination page={page} pageCount={4} onPageChange={setPage} />`}
      props={[
        { name: 'page / pageCount', type: 'number', desc: '当前页（从 1 开始）与总页数' },
        { name: 'onPageChange', type: '(page: number) => void', desc: '翻页回调' },
        { name: 'pageSize', type: 'number', desc: '当前每页条数' },
        {
          name: 'onPageSizeChange',
          type: '(size: number) => void',
          desc: '提供后显示选择器；切换后建议自己把 page 重置为 1',
        },
        {
          name: 'pageSizeOptions',
          type: 'number[]',
          def: '[10, 20, 50, 100]',
          desc: '可选的每页条数；当前 pageSize 不在其中时会自动补入',
        },
        { name: 'showSizeChanger', type: 'boolean', def: 'true', desc: '设为 false 关闭选择器' },
        { name: 'total', type: 'number', desc: '总条数，提供后在左侧显示“共 N 条”' },
      ]}
    />
  );
}
