import { Button, Input, Popover } from '../components/ui';
import { DocPage } from './DocPage';

export default function PopoverDoc() {
  return (
    <DocPage
      title="Popover"
      description="基于 Base UI Popover，用于承载轻量表单或说明内容，点击外部或按 Esc 关闭。"
      demo={
        <Popover
          trigger={<Button variant="glass">邀请成员</Button>}
          title="邀请成员"
          description="输入邮箱，对方将收到邀请链接。"
        >
          <div className="flex gap-2">
            <Input placeholder="name@company.com" className="flex-1" />
            <Button size="md">发送</Button>
          </div>
        </Popover>
      }
      demoCode={`<Popover
  trigger={<Button variant="glass">邀请成员</Button>}
  title="邀请成员"
  description="输入邮箱，对方将收到邀请链接。"
>
  <div className="flex gap-2">
    <Input placeholder="name@company.com" className="flex-1" />
    <Button size="md">发送</Button>
  </div>
</Popover>`}
      code={`<Popover trigger={<Button>邀请成员</Button>} title="邀请成员" description="…">
  <Input placeholder="name@company.com" />
</Popover>`}
      props={[
        { name: 'trigger', type: 'ReactElement', desc: '触发元素' },
        { name: 'title / description', type: 'ReactNode', desc: '标题与说明' },
        { name: 'className', type: 'string', desc: '覆盖弹层样式，如宽度' },
      ]}
    />
  );
}
