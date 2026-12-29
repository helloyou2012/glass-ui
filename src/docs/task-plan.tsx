import { useState } from 'react';
import { TaskPlan, type TaskPlanItem } from '../components/ui';
import { DocPage } from './DocPage';

const initial: TaskPlanItem[] = [
  { id: '1', title: '理解需求', status: 'completed', description: '确认目标与约束条件' },
  { id: '2', title: '检索相关文档', status: 'in_progress', description: '搜索毛玻璃实现方案' },
  { id: '3', title: '整理回答并标注引用', status: 'pending' },
];

function Demo() {
  const [items, setItems] = useState(initial);
  const advance = () => {
    const next = items.map((item) => ({ ...item }));
    const index = next.findIndex((item) => item.status !== 'completed');
    if (index === -1) {
      setItems(initial);
      return;
    }
    next[index].status = next[index].status === 'pending' ? 'in_progress' : 'completed';
    setItems(next);
  };
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted">card（默认）</div>
        <TaskPlan items={items} />
      </div>
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted">minimal 简约风</div>
        <TaskPlan variant="minimal" items={items} />
      </div>
      <button
        type="button"
        onClick={advance}
        className="focus-ring glass h-8 w-fit rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-hover"
      >
        {items.every((item) => item.status === 'completed') ? '重置计划' : '推进下一步'}
      </button>
    </div>
  );
}

export default function TaskPlanDoc() {
  return (
    <DocPage
      title="TaskPlan"
      description="AI 任务计划：按待办 / 进行中 / 已完成展示步骤列表与完成进度，可折叠。两种外观：card 带玻璃背景、进度条；minimal 无背景无边框、浅色文字，悬停图标切换为展开箭头，展开内容左侧带竖线。"
      demo={<Demo />}
      demoCode={`const [items, setItems] = useState([
  { id: "1", title: "理解需求", status: "completed", description: "确认目标与约束条件" },
  { id: "2", title: "检索相关文档", status: "in_progress", description: "搜索毛玻璃实现方案" },
  { id: "3", title: "整理回答并标注引用", status: "pending" },
]);

<TaskPlan items={items} />
<TaskPlan variant="minimal" items={items} title="执行计划" />`}
      code={`<TaskPlan
  variant="minimal"
  items={plan}
  title="任务计划"
  defaultOpen
/>`}
      props={[
        {
          name: 'items',
          type: 'TaskPlanItem[]',
          desc: 'id、title、status（pending / in_progress / completed），可选 description',
        },
        { name: 'title', type: 'ReactNode', def: '"任务计划"', desc: '标题，同时作为列表的无障碍名称' },
        { name: 'variant', type: '"card" | "minimal"', def: '"card"', desc: '卡片玻璃样式 / 无背景无边框的简约风' },
        { name: 'defaultOpen / open / onOpenChange', type: '—', def: 'true', desc: '默认展开；受控或非受控折叠状态' },
      ]}
    />
  );
}
