import { useState } from 'react';
import { Badge, type SortableItem, SortableList } from '../components/ui';
import { DocPage } from './DocPage';

export default function SortableDoc() {
  const [items, setItems] = useState<SortableItem[]>([
    {
      id: '1',
      content: (
        <div className="flex items-center justify-between">
          <span>写需求文档</span>
          <Badge tone="blue">P1</Badge>
        </div>
      ),
    },
    {
      id: '2',
      content: (
        <div className="flex items-center justify-between">
          <span>设计评审</span>
          <Badge>P2</Badge>
        </div>
      ),
    },
    {
      id: '3',
      content: (
        <div className="flex items-center justify-between">
          <span>前端实现</span>
          <Badge tone="red">P0</Badge>
        </div>
      ),
    },
    {
      id: '4',
      content: (
        <div className="flex items-center justify-between">
          <span>联调测试</span>
          <Badge>P2</Badge>
        </div>
      ),
    },
  ]);
  return (
    <DocPage
      title="SortableList"
      description="拖拽排序的列表，基于 dnd-kit。鼠标直接拖手柄；触屏长按 200ms 后拖动；键盘聚焦手柄后按空格拿起，方向键移动，再按空格放下，Esc 取消，并有中文的屏幕阅读器播报。"
      demo={
        <div className="w-full max-w-sm">
          <SortableList items={items} onItemsChange={setItems} />
        </div>
      }
      demoCode={`const [items, setItems] = useState<SortableItem[]>([
  {
    id: "1",
    content: (
      <div className="flex items-center justify-between">
        <span>写需求文档</span>
        <Badge tone="blue">P1</Badge>
      </div>
    ),
  },
  {
    id: "2",
    content: (
      <div className="flex items-center justify-between">
        <span>设计评审</span>
        <Badge>P2</Badge>
      </div>
    ),
  },
  {
    id: "3",
    content: (
      <div className="flex items-center justify-between">
        <span>前端实现</span>
        <Badge tone="red">P0</Badge>
      </div>
    ),
  },
  {
    id: "4",
    content: (
      <div className="flex items-center justify-between">
        <span>联调测试</span>
        <Badge>P2</Badge>
      </div>
    ),
  },
]);

<div className="w-full max-w-sm">
  <SortableList items={items} onItemsChange={setItems} />
</div>`}
      code={`const [items, setItems] = useState<SortableItem[]>([{ id: "1", content: "写需求文档" }, …]);
<SortableList items={items} onItemsChange={setItems} />`}
      props={[
        { name: 'items', type: '{ id: string; content: ReactNode }[]', desc: '列表项，id 需唯一' },
        { name: 'onItemsChange', type: '(items) => void', desc: '排序结果，受控' },
      ]}
    />
  );
}
