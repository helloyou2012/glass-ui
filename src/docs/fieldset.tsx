import { Checkbox, Fieldset, Input } from '../components/ui';
import { DocPage } from './DocPage';

export default function FieldsetDoc() {
  return (
    <DocPage
      title="Fieldset"
      description="表单分组。用原生 fieldset + legend，屏幕阅读器进入组内时会先朗读组名，再读每个字段，适合“通知方式”“收货地址”这类相关字段。"
      demo={
        <div className="w-full max-w-md">
          <Fieldset legend="通知方式" description="选择你希望收到通知的渠道。">
            <Checkbox label="邮件" defaultChecked />
            <Checkbox label="短信" />
            <label htmlFor="backup-email" className="flex flex-col gap-1.5 text-xs font-medium">
              备用邮箱
              <Input id="backup-email" type="email" placeholder="backup@company.com" />
            </label>
          </Fieldset>
        </div>
      }
      demoCode={`<div className="w-full max-w-md">
          <Fieldset legend="通知方式" description="选择你希望收到通知的渠道。">
            <Checkbox label="邮件" defaultChecked />
            <Checkbox label="短信" />
            <label className="flex flex-col gap-1.5 text-xs font-medium">备用邮箱<Input type="email" placeholder="backup@company.com" /></label>
          </Fieldset>
        </div>`}
      code={`<Fieldset legend="通知方式" description="选择你希望收到通知的渠道。">
  <Checkbox label="邮件" />
  <Checkbox label="短信" />
</Fieldset>`}
      props={[
        { name: 'legend', type: 'ReactNode', desc: '组名，会成为分组的可访问名称' },
        { name: 'description', type: 'ReactNode', desc: '组的补充说明' },
        { name: 'disabled', type: 'boolean', desc: '原生行为：禁用组内所有控件' },
      ]}
    />
  );
}
