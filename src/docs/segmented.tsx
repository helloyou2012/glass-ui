import { useState } from 'react';
import { Segmented } from '../components/ui';
import { DocPage } from './DocPage';

export default function SegmentedDoc() {
  const [mode, setMode] = useState('balanced');
  const [range, setRange] = useState('10m');
  return (
    <DocPage
      title="Segmented"
      description="分段控件，用于互斥的模式或范围选择。基于 Base UI ToggleGroup，选中块用 motion 在选项间滑动。"
      demo={
        <div className="flex flex-col gap-4">
          <Segmented
            value={mode}
            onValueChange={setMode}
            options={[
              { value: 'auto', label: '自动' },
              { value: 'quiet', label: '静音' },
              { value: 'balanced', label: '均衡' },
              { value: 'strong', label: '强力散热' },
            ]}
          />
          <Segmented
            size="sm"
            value={range}
            onValueChange={setRange}
            options={[
              { value: '10m', label: '10m' },
              { value: '30m', label: '30m' },
              { value: '1h', label: '1h' },
            ]}
          />
        </div>
      }
      demoCode={`const [mode, setMode] = useState("balanced");
const [range, setRange] = useState("10m");

<div className="flex flex-col gap-4">
  <Segmented
    value={mode}
    onValueChange={setMode}
    options={[
      { value: "auto", label: "自动" },
      { value: "quiet", label: "静音" },
      { value: "balanced", label: "均衡" },
      { value: "strong", label: "强力散热" },
    ]}
  />
  <Segmented
    size="sm"
    value={range}
    onValueChange={setRange}
    options={[
      { value: "10m", label: "10m" },
      { value: "30m", label: "30m" },
      { value: "1h", label: "1h" },
    ]}
  />
</div>`}
      code={`const [mode, setMode] = useState("balanced");
<Segmented value={mode} onValueChange={setMode}
  options={[{ value: "auto", label: "自动" }, { value: "quiet", label: "静音" }]} />`}
      props={[
        { name: 'options', type: '{ value; label }[]', desc: '选项' },
        { name: 'value', type: 'string', desc: '当前值（受控）' },
        { name: 'onValueChange', type: '(value: string) => void', desc: '切换回调' },
        { name: 'size', type: '"sm" | "md"', def: '"md"', desc: '尺寸' },
      ]}
    />
  );
}
