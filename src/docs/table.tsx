import { Plus } from 'lucide-react';
import { Avatar, Badge, Button, type Column, DataTable } from '../components/ui';
import { DocPage } from './DocPage';

interface Issue {
  id: string;
  title: string;
  assignee: string;
  status: '进行中' | '待处理' | '已完成';
  points: number;
}
const data: Issue[] = [
  { id: 'ENG-101', title: '重构登录流程', assignee: '林晓', status: '进行中', points: 5 },
  { id: 'ENG-102', title: '修复暗色模式对比度', assignee: '陈默', status: '已完成', points: 2 },
  { id: 'ENG-103', title: '新增导出 CSV', assignee: '王岚', status: '待处理', points: 3 },
  { id: 'ENG-104', title: '优化首屏加载', assignee: '林晓', status: '进行中', points: 8 },
  { id: 'ENG-105', title: '接入通知中心', assignee: '赵宁', status: '待处理', points: 5 },
  { id: 'ENG-106', title: '完善权限模型', assignee: '陈默', status: '已完成', points: 13 },
  { id: 'ENG-107', title: '补充单元测试', assignee: '王岚', status: '进行中', points: 3 },
];
const big: Issue[] = Array.from({ length: 5000 }, (_, i) => ({
  id: `ENG-${1000 + i}`,
  title: `任务 ${i + 1}`,
  assignee: ['林晓', '陈默', '王岚', '赵宁'][i % 4],
  status: (['进行中', '待处理', '已完成'] as const)[i % 3],
  points: (i % 13) + 1,
}));
const tone = { 进行中: 'blue', 待处理: 'neutral', 已完成: 'green' } as const;

const columns: Column<Issue>[] = [
  {
    key: 'id',
    header: '编号',
    sortValue: (r) => r.id,
    cell: (r) => <span className="font-mono text-xs text-muted">{r.id}</span>,
  },
  { key: 'title', header: '标题', sortValue: (r) => r.title, filter: 'text' },
  {
    key: 'assignee',
    header: '负责人',
    cell: (r) => (
      <span className="inline-flex items-center gap-2">
        <Avatar size="sm" name={r.assignee} />
        {r.assignee}
      </span>
    ),
  },
  {
    key: 'status',
    header: '状态',
    filter: 'select',
    sortValue: (r) => r.status,
    cell: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge>,
  },
  { key: 'points', header: '点数', align: 'right', sortValue: (r) => r.points },
];

const bigColumns: Column<Issue>[] = [
  { key: 'id', header: '编号', cell: (r) => <span className="font-mono text-xs text-muted">{r.id}</span> },
  { key: 'title', header: '标题', filter: 'text' },
  { key: 'assignee', header: '负责人', filter: 'select' },
  { key: 'points', header: '点数', align: 'right', sortValue: (r) => r.points },
];

export default function TableDoc() {
  return (
    <DocPage
      title="Table"
      description="提供 Table 系列原语，以及 DataTable：表格上方的全局搜索、表头筛选图标（点击弹出下拉）、排序、行选择，以及带页码和每页条数选择的分页（使用 Pagination 组件）；数据上千行时开启 virtual 虚拟滚动，只渲染可见行。点击表头文字排序（升序 → 降序 → 取消）。"
      demo={
        <div className="flex w-full flex-col gap-8">
          <div>
            <div className="mb-2 text-xs text-muted">
              表格上方搜索 · 表头图标筛选 · 排序 · 选择 · 分页（可切换每页条数）
            </div>
            <DataTable
              columns={columns}
              data={data}
              rowKey={(r) => r.id}
              selectable
              pageSize={5}
              pageSizeOptions={[5, 10, 20]}
              searchable={{ placeholder: '搜索编号、标题、负责人…' }}
              toolbar={
                <Button size="sm" icon={<Plus className="size-3.5" />}>
                  新建
                </Button>
              }
            />
          </div>
          <div>
            <div className="mb-2 text-xs text-muted">虚拟滚动：5000 行，任意时刻只渲染十几行，搜索与筛选同样可用</div>
            <DataTable
              columns={bigColumns}
              data={big}
              rowKey={(r) => r.id}
              selectable
              searchable
              virtual={{ height: 280 }}
            />
          </div>
        </div>
      }
      demoCode={`interface Issue {
  id: string;
  title: string;
  assignee: string;
  status: "进行中" | "待处理" | "已完成";
  points: number;
}
const data: Issue[] = [
  { id: "ENG-101", title: "重构登录流程", assignee: "林晓", status: "进行中", points: 5 },
  { id: "ENG-102", title: "修复暗色模式对比度", assignee: "陈默", status: "已完成", points: 2 },
  { id: "ENG-103", title: "新增导出 CSV", assignee: "王岚", status: "待处理", points: 3 },
  { id: "ENG-104", title: "优化首屏加载", assignee: "林晓", status: "进行中", points: 8 },
  { id: "ENG-105", title: "接入通知中心", assignee: "赵宁", status: "待处理", points: 5 },
  { id: "ENG-106", title: "完善权限模型", assignee: "陈默", status: "已完成", points: 13 },
  { id: "ENG-107", title: "补充单元测试", assignee: "王岚", status: "进行中", points: 3 },
];
const big: Issue[] = Array.from({ length: 5000 }, (_, i) => ({
  id: \`ENG-\${1000 + i}\`,
  title: \`任务 \${i + 1}\`,
  assignee: ["林晓", "陈默", "王岚", "赵宁"][i % 4],
  status: (["进行中", "待处理", "已完成"] as const)[i % 3],
  points: (i % 13) + 1,
}));
const tone = { 进行中: "blue", 待处理: "neutral", 已完成: "green" } as const;

const columns: Column<Issue>[] = [
  {
    key: "id",
    header: "编号",
    sortValue: (r) => r.id,
    cell: (r) => <span className="font-mono text-xs text-muted">{r.id}</span>,
  },
  { key: "title", header: "标题", sortValue: (r) => r.title, filter: "text" },
  {
    key: "assignee",
    header: "负责人",
    cell: (r) => (
      <span className="inline-flex items-center gap-2">
        <Avatar size="sm" name={r.assignee} />
        {r.assignee}
      </span>
    ),
  },
  {
    key: "status",
    header: "状态",
    filter: "select",
    sortValue: (r) => r.status,
    cell: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge>,
  },
  { key: "points", header: "点数", align: "right", sortValue: (r) => r.points },
];

const bigColumns: Column<Issue>[] = [
  { key: "id", header: "编号", cell: (r) => <span className="font-mono text-xs text-muted">{r.id}</span> },
  { key: "title", header: "标题", filter: "text" },
  { key: "assignee", header: "负责人", filter: "select" },
  { key: "points", header: "点数", align: "right", sortValue: (r) => r.points },
];

<div className="flex w-full flex-col gap-8">
  <div>
    <div className="mb-2 text-xs text-muted">
      表格上方搜索 · 表头图标筛选 · 排序 · 选择 · 分页（可切换每页条数）
    </div>
    <DataTable
      columns={columns}
      data={data}
      rowKey={(r) => r.id}
      selectable
      pageSize={5}
      pageSizeOptions={[5, 10, 20]}
      searchable={{ placeholder: "搜索编号、标题、负责人…" }}
      toolbar={
        <Button size="sm" icon={<Plus className="size-3.5" />}>
          新建
        </Button>
      }
    />
  </div>
  <div>
    <div className="mb-2 text-xs text-muted">虚拟滚动：5000 行，任意时刻只渲染十几行，搜索与筛选同样可用</div>
    <DataTable
      columns={bigColumns}
      data={big}
      rowKey={(r) => r.id}
      selectable
      searchable
      virtual={{ height: 280 }}
    />
  </div>
</div>`}
      code={`const columns: Column<Issue>[] = [
  { key: "title", header: "标题", sortValue: (r) => r.title },
  { key: "status", header: "状态", cell: (r) => <Badge>{r.status}</Badge> },
  { key: "points", header: "点数", align: "right", sortValue: (r) => r.points },
];

<DataTable columns={columns} data={data} rowKey={(r) => r.id} selectable pageSize={5} />

// 分页使用 Pagination 组件：页码 + 每页条数选择器
<DataTable … pageSize={10} pageSizeOptions={[10, 20, 50]} />
// 固定每页条数、隐藏选择器
<DataTable … pageSize={10} showSizeChanger={false} />

// 表格上方的搜索框：在所有列的文本里做包含匹配
<DataTable … searchable={{ placeholder: "搜索…" }} toolbar={<Button>新建</Button>} />

// 列筛选：表头出现筛选图标，点击弹出下拉；有筛选时图标变蓝并带小圆点
// filter: "text"（输入关键词，包含匹配）或 "select"（从该列取值里选）
{ key: "status", header: "状态", filter: "select" }

// 上千行：虚拟滚动（不分页，需要给定滚动区高度）
<DataTable columns={columns} data={bigData} rowKey={(r) => r.id} virtual={{ height: 320 }} />

// 需要完全自定义时，直接使用原语：
// <Table><TableHeader>…</TableHeader><TableBody><TableRow><TableCell/></TableRow></TableBody></Table>`}
      props={[
        { name: 'columns', type: 'Column<T>[]', desc: '列配置：key / header / cell / sortValue / align' },
        { name: 'data', type: 'T[]', desc: '数据' },
        { name: 'rowKey', type: '(row: T) => string', desc: '行唯一标识' },
        { name: 'selectable', type: 'boolean', def: 'false', desc: '显示选择列' },
        { name: 'pageSize', type: 'number', def: '5', desc: '初始每页条数（虚拟滚动模式下无效）' },
        { name: 'pageSizeOptions', type: 'number[]', def: '[5, 10, 20, 50]', desc: '每页条数选项' },
        {
          name: 'showSizeChanger',
          type: 'boolean',
          def: 'true',
          desc: '设为 false 关闭“每页条数”选择器，固定为 pageSize',
        },
        {
          name: 'onPageSizeChange',
          type: '(size: number) => void',
          desc: '切换每页条数时回调；切换后会保持当前页的第一行仍在视野内',
        },
        {
          name: 'virtual',
          type: '{ height: number; rowHeight?: number }',
          desc: '开启虚拟滚动：height 为滚动区高度，rowHeight 默认 40，行高需固定',
        },
        { name: 'searchable', type: 'boolean | { placeholder? }', desc: '在表格上方显示搜索框，匹配所有列的文本' },
        { name: 'toolbar', type: 'ReactNode', desc: '表格上方右侧的操作区，如“新建”按钮' },
        {
          name: 'Column.filter',
          type: '"text" | "select"',
          desc: '该列的筛选方式：表头显示筛选图标，点击弹出下拉；有生效筛选时工具栏出现“清除筛选”',
        },
        {
          name: 'Column.filterValue',
          type: '(row) => string',
          desc: '用于搜索与筛选的文本，默认取 row[key]；列里用 cell 渲染了组件时，建议提供',
        },
        { name: 'onSelectionChange', type: '(keys: string[]) => void', desc: '选择变化回调' },
        { name: 'empty', type: 'ReactNode', desc: '空状态文案' },
      ]}
    />
  );
}
