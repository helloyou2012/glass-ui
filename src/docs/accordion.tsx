import { Accordion } from '../components/ui';
import { DocPage } from './DocPage';

const items = [
  { value: 'a', title: '如何邀请团队成员？', content: '在“设置 → 成员”中输入邮箱，对方会收到邀请链接。' },
  { value: 'b', title: '可以导出数据吗？', content: '支持导出为 CSV 与 JSON，入口在每个列表的右上角菜单。' },
  { value: 'c', title: '如何取消订阅？', content: '在“设置 → 账单”中随时取消，当前周期结束前仍可使用。' },
];

export default function AccordionDoc() {
  return (
    <DocPage
      title="Accordion"
      description="折叠面板，基于 Base UI Accordion，展开收起带高度过渡。默认同时只展开一项。"
      demo={
        <div className="grid w-full gap-4 md:grid-cols-2">
          <Accordion items={items} defaultValue={['a']} />
          <Accordion items={items} multiple defaultValue={['a', 'b']} />
        </div>
      }
      demoCode={`const items = [
  { value: "a", title: "如何邀请团队成员？", content: "在“设置 → 成员”中输入邮箱，对方会收到邀请链接。" },
  { value: "b", title: "可以导出数据吗？", content: "支持导出为 CSV 与 JSON，入口在每个列表的右上角菜单。" },
  { value: "c", title: "如何取消订阅？", content: "在“设置 → 账单”中随时取消，当前周期结束前仍可使用。" },
];

<div className="grid w-full gap-4 md:grid-cols-2">
  <Accordion items={items} defaultValue={["a"]} />
  <Accordion items={items} multiple defaultValue={["a", "b"]} />
</div>`}
      code={`<Accordion items={items} defaultValue={["a"]} />
<Accordion items={items} multiple />`}
      props={[
        { name: 'items', type: '{ value; title; content }[]', desc: '面板配置' },
        { name: 'multiple', type: 'boolean', def: 'false', desc: '允许同时展开多项' },
        { name: 'defaultValue', type: 'string[]', desc: '默认展开项' },
      ]}
    />
  );
}
