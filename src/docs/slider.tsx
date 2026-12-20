import { useState } from 'react';
import { Slider } from '../components/ui';
import { DocPage } from './DocPage';

export default function SliderDoc() {
  const [v, setV] = useState<number | readonly number[]>(35);
  return (
    <DocPage
      title="Slider"
      description="基于 Base UI Slider，支持键盘与触摸拖动。"
      demo={
        <div className="w-full max-w-sm">
          <Slider value={v} onValueChange={setV} />
          <p className="mt-2 text-xs text-muted">当前值：{String(v)}</p>
        </div>
      }
      demoCode={`const [v, setV] = useState<number | readonly number[]>(35);

<div className="w-full max-w-sm">
  <Slider value={v} onValueChange={setV} />
  <p className="mt-2 text-xs text-muted">当前值：{String(v)}</p>
</div>`}
      code={`const [v, setV] = useState(35);
<Slider value={v} onValueChange={setV} min={0} max={100} />`}
      props={[
        { name: 'value / defaultValue', type: 'number | number[]', desc: '受控 / 非受控' },
        { name: 'onValueChange', type: '(value) => void', desc: '拖动时回调' },
        { name: 'min / max / step', type: 'number', def: '0 / 100 / 1', desc: '范围与步长' },
      ]}
    />
  );
}
