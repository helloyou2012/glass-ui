import { useState } from 'react';
import { Select } from '../components/ui';
import { DocPage } from './DocPage';

const options = [
  { value: 'design', label: '设计' },
  { value: 'frontend', label: '前端工程' },
  { value: 'backend', label: '后端工程' },
  { value: 'pm', label: '产品' },
];

export default function SelectDoc() {
  const [v, setV] = useState<string | null>(null);
  return (
    <DocPage
      title="Select"
      description="基于 Base UI Select，支持键盘检索与导航，弹层使用玻璃样式并带缩放过渡。"
      demo={
        <div className="w-full max-w-xs">
          <Select options={options} value={v} onValueChange={setV} placeholder="选择职能" />
          <p className="mt-2 text-xs text-muted">当前值：{v ?? '未选择'}</p>
        </div>
      }
      demoCode={`const options = [
  { value: "design", label: "设计" },
  { value: "frontend", label: "前端工程" },
  { value: "backend", label: "后端工程" },
  { value: "pm", label: "产品" },
];
const [v, setV] = useState<string | null>(null);

<div className="w-full max-w-xs">
  <Select options={options} value={v} onValueChange={setV} placeholder="选择职能" />
  <p className="mt-2 text-xs text-muted">当前值：{v ?? "未选择"}</p>
</div>`}
      code={`const options = [{ value: "design", label: "设计" }, …];
<Select options={options} value={v} onValueChange={setV} placeholder="选择职能" />`}
      props={[
        { name: 'options', type: '{ value: string; label: string }[]', desc: '选项列表' },
        { name: 'value / defaultValue', type: 'string | null', desc: '受控 / 非受控' },
        { name: 'onValueChange', type: '(value: string | null) => void', desc: '选中回调' },
        { name: 'placeholder', type: 'string', def: '"请选择"', desc: '未选择时的占位文案' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态' },
      ]}
    />
  );
}
