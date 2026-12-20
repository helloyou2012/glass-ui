import { useState } from 'react';
import { Switch } from '../components/ui';
import { DocPage } from './DocPage';

export default function SwitchDoc() {
  const [on, setOn] = useState(true);
  return (
    <DocPage
      title="Switch"
      description="基于 Base UI Switch，滑块使用 motion 弹簧动画。"
      demo={
        <>
          <Switch label={on ? '已开启' : '已关闭'} checked={on} onCheckedChange={setOn} />
          <Switch label="禁用" disabled />
        </>
      }
      demoCode={`const [on, setOn] = useState(true);

<Switch label={on ? "已开启" : "已关闭"} checked={on} onCheckedChange={setOn} />
<Switch label="禁用" disabled />`}
      code={`const [on, setOn] = useState(true);
<Switch label="自动保存" checked={on} onCheckedChange={setOn} />`}
      props={[
        { name: 'label', type: 'ReactNode', desc: '右侧文案' },
        { name: 'checked / defaultChecked', type: 'boolean', desc: '受控 / 非受控' },
        { name: 'onCheckedChange', type: '(checked: boolean) => void', desc: '状态变化回调' },
      ]}
    />
  );
}
