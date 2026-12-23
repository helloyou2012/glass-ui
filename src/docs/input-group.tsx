import { Search } from 'lucide-react';
import { InputGroup } from '../components/ui';
import { DocPage } from './DocPage';

export default function InputGroupDoc() {
  return (
    <DocPage
      title="InputGroup"
      description="带前后缀的输入框：网址前缀、单位、图标、按钮。附加内容和输入框共用一个边框与聚焦光环，附加内容本身不可聚焦（除非你放按钮）。"
      demo={
        <div className="flex w-full max-w-sm flex-col gap-3">
          <label htmlFor="demo-url" className="flex flex-col gap-1.5 text-xs font-medium">
            网址
            <InputGroup id="demo-url" prefix="https://" suffix=".glass-ui.dev" defaultValue="my-site" />
          </label>
          <label htmlFor="demo-amount" className="flex flex-col gap-1.5 text-xs font-medium">
            金额
            <InputGroup id="demo-amount" prefix="¥" suffix="元" defaultValue="1280" inputMode="decimal" />
          </label>
          <label htmlFor="demo-search" className="flex flex-col gap-1.5 text-xs font-medium">
            搜索
            <InputGroup id="demo-search" prefix={<Search />} placeholder="搜索…" />
          </label>
          <label htmlFor="demo-invalid" className="flex flex-col gap-1.5 text-xs font-medium">
            错误态
            <InputGroup id="demo-invalid" prefix="@" invalid defaultValue="bad name" />
          </label>
        </div>
      }
      demoCode={`<div className="flex w-full max-w-sm flex-col gap-3">
          <label htmlFor="demo-url" className="flex flex-col gap-1.5 text-xs font-medium">网址<InputGroup id="demo-url" prefix="https://" suffix=".glass-ui.dev" defaultValue="my-site" /></label>
          <label htmlFor="demo-amount" className="flex flex-col gap-1.5 text-xs font-medium">金额<InputGroup id="demo-amount" prefix="¥" suffix="元" defaultValue="1280" inputMode="decimal" /></label>
          <label htmlFor="demo-search" className="flex flex-col gap-1.5 text-xs font-medium">搜索<InputGroup id="demo-search" prefix={<Search />} placeholder="搜索…" /></label>
          <label htmlFor="demo-invalid" className="flex flex-col gap-1.5 text-xs font-medium">错误态<InputGroup id="demo-invalid" prefix="@" invalid defaultValue="bad name" /></label>
        </div>`}
      code={`<InputGroup prefix="https://" suffix=".glass-ui.dev" defaultValue="my-site" />
<InputGroup prefix="¥" suffix="元" inputMode="decimal" />
<InputGroup suffix={<button type="button" aria-label="显示密码">…</button>} type="password" />`}
      props={[
        { name: 'prefix / suffix', type: 'ReactNode', desc: '左 / 右附加内容，可以是文字、图标或按钮' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态，同时设置 aria-invalid' },
        { name: '...props', type: 'Base UI Input props', desc: '透传 value、onChange、type 等' },
      ]}
    />
  );
}
