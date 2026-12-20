import { Textarea } from '../components/ui';
import { DocPage } from './DocPage';

export default function TextareaDoc() {
  return (
    <DocPage
      title="Textarea"
      description="多行输入，与 Input 保持一致的聚焦光环与错误态。"
      demo={
        <div className="flex w-full max-w-sm flex-col gap-3">
          <Textarea placeholder="写点什么…" />
          <Textarea invalid defaultValue="内容不合法" />
        </div>
      }
      demoCode={`<div className="flex w-full max-w-sm flex-col gap-3">
  <Textarea placeholder="写点什么…" />
  <Textarea invalid defaultValue="内容不合法" />
</div>`}
      code={`<Textarea placeholder="写点什么…" rows={4} />
<Textarea invalid />`}
      props={[
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态' },
        { name: '...props', type: 'textarea 原生属性', desc: '透传 value、onChange、rows 等' },
      ]}
    />
  );
}
