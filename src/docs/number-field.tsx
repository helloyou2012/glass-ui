import { useState } from 'react';
import { NumberField } from '../components/ui';
import { DocPage } from './DocPage';

export default function NumberFieldDoc() {
  const [v, setV] = useState<number | null>(3);
  return (
    <DocPage
      title="NumberField"
      description="基于 Base UI NumberField，带加减按钮，支持键盘上下键与范围限制。"
      demo={
        <>
          <NumberField value={v} onValueChange={setV} min={0} max={10} />
          <span className="text-xs text-muted">当前值：{v ?? '空'}（0–10）</span>
          <NumberField defaultValue={50} step={5} />
        </>
      }
      demoCode={`const [v, setV] = useState<number | null>(3);

<NumberField value={v} onValueChange={setV} min={0} max={10} />
<span className="text-xs text-muted">当前值：{v ?? "空"}（0–10）</span>
<NumberField defaultValue={50} step={5} />`}
      code={`<NumberField value={n} onValueChange={setN} min={0} max={10} step={1} />`}
      props={[
        { name: 'value / defaultValue', type: 'number | null', desc: '受控 / 非受控' },
        { name: 'onValueChange', type: '(value: number | null) => void', desc: '变化回调' },
        { name: 'min / max / step', type: 'number', desc: '范围与步长' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态' },
      ]}
    />
  );
}
