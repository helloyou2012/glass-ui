import { useState } from 'react';
import { Kanban, type KanbanItems } from '../components/ui';
import { DocPage } from './DocPage';

export default function KanbanDoc() {
  const [items, setItems] = useState<KanbanItems>({
    todo: [
      { id: 'a', title: '设计评审', meta: '林晓' },
      { id: 'b', title: '补充单元测试', meta: '陈默' },
      { id: 'c', title: '接入通知中心', meta: '赵宁' },
    ],
    doing: [{ id: 'd', title: '重构登录流程', meta: '林晓' }],
    done: [{ id: 'e', title: '修复暗色对比度', meta: '王岚' }],
  });
  return (
    <DocPage
      title="Kanban"
      description="看板：卡片可在列内排序、跨列拖动，空列也能放入。鼠标拖动；触屏长按后拖动；键盘聚焦卡片后按空格拿起，方向键移动，再按空格放下。移动逻辑是纯函数 moveCard，已有单元测试。"
      demo={
        <Kanban
          className="w-full"
          columns={[
            { id: 'todo', title: '待办' },
            { id: 'doing', title: '进行中' },
            { id: 'done', title: '已完成' },
          ]}
          items={items}
          onItemsChange={setItems}
        />
      }
      demoCode={`const [items, setItems] = useState<KanbanItems>({
  todo: [
    { id: "a", title: "设计评审", meta: "林晓" },
    { id: "b", title: "补充单元测试", meta: "陈默" },
    { id: "c", title: "接入通知中心", meta: "赵宁" },
  ],
  doing: [{ id: "d", title: "重构登录流程", meta: "林晓" }],
  done: [{ id: "e", title: "修复暗色对比度", meta: "王岚" }],
});

<Kanban
  className="w-full"
  columns={[
    { id: "todo", title: "待办" },
    { id: "doing", title: "进行中" },
    { id: "done", title: "已完成" },
  ]}
  items={items}
  onItemsChange={setItems}
/>`}
      code={`const [items, setItems] = useState<KanbanItems>({
  todo: [{ id: "a", title: "设计评审", meta: "林晓" }],
  doing: [],
});
<Kanban columns={[{ id: "todo", title: "待办" }, { id: "doing", title: "进行中" }]}
        items={items} onItemsChange={setItems} />`}
      props={[
        { name: 'columns', type: '{ id; title }[]', desc: '列，id 不能与卡片 id 重复' },
        { name: 'items', type: 'Record<columnId, { id; title; meta? }[]>', desc: '每列的卡片，受控' },
        { name: 'onItemsChange', type: '(items) => void', desc: '拖动过程中跨列会实时回调，结束时再回调一次' },
        {
          name: 'moveCard',
          type: '(items, activeId, overId) => items',
          desc: '导出的纯函数，可在拖动之外复用（如“移到下一列”按钮）',
        },
      ]}
    />
  );
}
