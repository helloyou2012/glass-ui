import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Breadcrumb } from '../components/ui/breadcrumb';
import { Button } from '../components/ui/button';
import { Combobox } from '../components/ui/combobox';
import { EmptyState } from '../components/ui/empty-state';
import { Input } from '../components/ui/input';
import { ScrollArea } from '../components/ui/scroll-area';
import { Select } from '../components/ui/select';
import { Tabs } from '../components/ui/tabs';
import { Textarea } from '../components/ui/textarea';
import { Timeline } from '../components/ui/timeline';
import { cn } from '../lib/cn';

type Status = '待处理' | '进行中' | '已完成';
interface Issue {
  id: string;
  title: string;
  status: Status;
  assignee: string;
  body: string;
  comments: { who: string; text: string; time: string }[];
}

const people = ['林晓', '陈默', '王岚', '赵宁'].map((n) => ({ value: n, label: n }));
const statuses = (['待处理', '进行中', '已完成'] as const).map((s) => ({ value: s, label: s }));
const tone = { 待处理: 'neutral', 进行中: 'blue', 已完成: 'green' } as const;

const initial: Issue[] = [
  {
    id: 'ENG-101',
    title: '重构登录流程',
    status: '进行中',
    assignee: '林晓',
    body: '把登录、注册和找回密码合并到同一套表单组件里，统一校验与错误提示。',
    comments: [{ who: '陈默', text: '错误提示需要更明确。', time: '2 小时前' }],
  },
  {
    id: 'ENG-102',
    title: '修复暗色模式对比度',
    status: '已完成',
    assignee: '陈默',
    body: '次要文字在深色毛玻璃上低于 4.5:1，需要调整 --muted。',
    comments: [],
  },
  {
    id: 'ENG-103',
    title: '新增导出 CSV',
    status: '待处理',
    assignee: '王岚',
    body: '表格右上角增加“导出”，导出当前筛选后的全部行。',
    comments: [],
  },
  {
    id: 'ENG-104',
    title: '优化首屏加载',
    status: '进行中',
    assignee: '赵宁',
    body: '拆分路由，延迟加载文档站的 Playground 与图表。',
    comments: [{ who: '林晓', text: '建议先做路由拆分。', time: '昨天' }],
  },
];

/** 列表 + 详情：左侧可搜索的列表，右侧详情（改状态、指派、评论）。窄屏下列表与详情上下排列 */
export default function ListDetailPage() {
  const [issues, setIssues] = useState(initial);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(initial[0].id);
  const [draft, setDraft] = useState('');

  const shown = useMemo(
    () => issues.filter((i) => `${i.id}${i.title}${i.assignee}`.toLowerCase().includes(q.trim().toLowerCase())),
    [issues, q],
  );
  const cur = issues.find((i) => i.id === sel);
  const patch = (id: string, p: Partial<Issue>) => setIssues((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const post = () => {
    if (cur && draft.trim()) {
      patch(cur.id, { comments: [{ who: '我', text: draft.trim(), time: '刚刚' }, ...cur.comments] });
      setDraft('');
    }
  };

  return (
    <div className="grid min-h-[520px] md:grid-cols-[300px_1fr]">
      <aside className="flex flex-col border-b border-line md:border-b-0 md:border-r">
        <div className="p-3">
          <Input
            icon={<Search />}
            type="search"
            aria-label="搜索问题"
            placeholder="搜索问题…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <ScrollArea className="max-h-64 flex-1 md:max-h-none">
          <ul aria-label="问题列表" className="flex flex-col gap-0.5 px-2 pb-2">
            {shown.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => setSel(i.id)}
                  aria-current={i.id === sel ? 'true' : undefined}
                  className={cn(
                    'focus-ring flex w-full flex-col gap-1 rounded-lg px-3 py-2 text-left',
                    i.id === sel ? 'glass-strong' : 'hover:bg-hover',
                  )}
                >
                  <span className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted">{i.id}</span>
                    <Badge tone={tone[i.status]}>{i.status}</Badge>
                  </span>
                  <span className="text-[13px] font-medium">{i.title}</span>
                </button>
              </li>
            ))}
            {shown.length === 0 && (
              <li className="px-3 py-8 text-center text-[13px] text-muted">没有匹配“{q}”的问题</li>
            )}
          </ul>
        </ScrollArea>
      </aside>

      <main className="min-w-0 p-4 sm:p-6">
        {!cur ? (
          <EmptyState title="选择一个问题" description="从左侧列表里选一个，在这里查看详情。" />
        ) : (
          <div className="flex flex-col gap-5">
            <div>
              <Breadcrumb items={[{ label: '工程' }, { label: '问题' }, { label: cur.id }]} />
              <h1 className="mt-2 text-xl font-semibold tracking-tight">{cur.title}</h1>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label htmlFor="issue-status" className="flex flex-col gap-1.5 text-xs font-medium">
                状态
                <Select
                  id="issue-status"
                  value={cur.status}
                  onValueChange={(v) => v && patch(cur.id, { status: v as Status })}
                  options={statuses}
                />
              </label>
              <label htmlFor="issue-assignee" className="flex flex-col gap-1.5 text-xs font-medium">
                负责人
                <Combobox
                  id="issue-assignee"
                  options={people}
                  value={cur.assignee}
                  onValueChange={(v) => v && patch(cur.id, { assignee: v })}
                />
              </label>
            </div>
            <Tabs
              items={[
                {
                  value: 'desc',
                  label: '描述',
                  content: <p className="text-[13px] leading-relaxed text-fg">{cur.body}</p>,
                },
                {
                  value: 'activity',
                  label: `活动（${cur.comments.length}）`,
                  content: (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-2">
                        <Textarea
                          aria-label="写评论"
                          placeholder="写评论…"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                        />
                        <div>
                          <Button size="sm" disabled={!draft.trim()} onClick={post}>
                            发表评论
                          </Button>
                        </div>
                      </div>
                      {cur.comments.length === 0 ? (
                        <p className="text-[13px] text-muted">还没有评论。</p>
                      ) : (
                        <Timeline
                          items={cur.comments.map((c) => ({
                            title: c.who,
                            time: c.time,
                            description: c.text,
                            icon: <Avatar size="sm" name={c.who} />,
                          }))}
                        />
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}
      </main>
    </div>
  );
}
