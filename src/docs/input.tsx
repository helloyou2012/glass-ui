import { Mail, Search } from 'lucide-react';
import { Input } from '../components/ui';
import { DocPage } from './DocPage';

export default function InputDoc() {
  return (
    <DocPage
      title="Input"
      description="基于 Base UI Input，聚焦时显示蓝色光环，可带前置图标与错误态。"
      demo={
        <div className="flex w-full max-w-xs flex-col gap-3">
          <Input placeholder="默认输入框" />
          <Input icon={<Search />} placeholder="搜索…" />
          <Input icon={<Mail />} defaultValue="not-an-email" invalid />
          <Input placeholder="禁用" disabled />
        </div>
      }
      demoCode={`<div className="flex w-full max-w-xs flex-col gap-3">
  <Input placeholder="默认输入框" />
  <Input icon={<Search />} placeholder="搜索…" />
  <Input icon={<Mail />} defaultValue="not-an-email" invalid />
  <Input placeholder="禁用" disabled />
</div>`}
      code={`<Input icon={<Search />} placeholder="搜索…" />
<Input invalid defaultValue="错误值" />`}
      props={[
        { name: 'icon', type: 'ReactNode', desc: '前置图标' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态，同时设置 aria-invalid' },
        { name: '...props', type: 'Base UI Input props', desc: '透传 value、onChange、disabled 等' },
      ]}
    />
  );
}
