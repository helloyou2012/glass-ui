import { Checkbox } from '../components/ui';
import { DocPage } from './DocPage';

export default function CheckboxDoc() {
  return (
    <DocPage
      title="Checkbox"
      description="基于 Base UI Checkbox，勾选图标带弹入动效。"
      demo={
        <>
          <Checkbox label="接收邮件通知" defaultChecked />
          <Checkbox label="自动同步" />
          <Checkbox label="禁用" disabled />
        </>
      }
      demoCode={`<Checkbox label="接收邮件通知" defaultChecked />
<Checkbox label="自动同步" />
<Checkbox label="禁用" disabled />`}
      code={`<Checkbox label="接收邮件通知" defaultChecked onCheckedChange={console.log} />`}
      props={[
        { name: 'label', type: 'ReactNode', desc: '右侧文案' },
        { name: 'checked / defaultChecked', type: 'boolean', desc: '受控 / 非受控' },
        { name: 'onCheckedChange', type: '(checked: boolean) => void', desc: '状态变化回调' },
      ]}
    />
  );
}
