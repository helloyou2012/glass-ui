import { useState } from 'react';
import { ContextMeter, type ContextSegment, Slider } from '../components/ui';
import { DocPage } from './DocPage';

const LIMIT = 128_000;

function Demo() {
  const [used, setUsed] = useState(42_000);
  const segments: ContextSegment[] = [
    { label: '系统提示', value: Math.min(used, 4_000), tone: 'muted' },
    { label: '对话历史', value: Math.max(0, Math.round((used - 4_000) * 0.6)), tone: 'primary' },
    { label: '当前输入', value: Math.max(0, Math.round((used - 4_000) * 0.4)), tone: 'success' },
  ];
  return (
    <div className="w-full max-w-md space-y-5">
      <ContextMeter used={used} limit={LIMIT} segments={segments} />
      <ContextMeter used={used} limit={LIMIT} label="单色进度条" />
      <Slider
        aria-label="调整已用 token"
        value={used}
        min={0}
        max={LIMIT}
        step={1000}
        onValueChange={(v) => setUsed(Number(v))}
      />
    </div>
  );
}

const demoCode = `const [used, setUsed] = useState(42000);
const segments = [
  { label: "系统提示", value: 4000, tone: "muted" },
  { label: "对话历史", value: 22800, tone: "primary" },
  { label: "当前输入", value: 15200, tone: "success" },
];

<ContextMeter used={used} limit={128000} segments={segments} />
<ContextMeter used={used} limit={128000} />`;

export default function ContextMeterDoc() {
  return (
    <DocPage
      title="ContextMeter"
      description="上下文窗口用量：显示已用 / 上限与百分比，可传 segments 按类别拆分为分段进度条并显示图例；达到 75% 变警告色，90% 变危险色并给出提示。"
      demo={<Demo />}
      demoCode={demoCode}
      code={`<ContextMeter
  used={usage.totalTokens}
  limit={model.contextWindow}
  segments={[
    { label: "系统提示", value: usage.system, tone: "muted" },
    { label: "对话历史", value: usage.history },
  ]}
/>`}
      props={[
        { name: 'used / limit', type: 'number', desc: '已用与上限 token 数' },
        { name: 'segments', type: 'ContextSegment[]', desc: '分段数据：label、value、可选 tone' },
        { name: 'label', type: 'ReactNode', def: '"上下文用量"', desc: '标题' },
        { name: 'legend', type: 'boolean', def: 'true', desc: '有分段时是否显示图例' },
      ]}
    />
  );
}
