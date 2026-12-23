import { useState } from 'react';
import { TimePicker } from '../components/ui';
import { DocPage } from './DocPage';

export default function TimePickerDoc() {
  const [a, setA] = useState<string | null>('09:30');
  const [b, setB] = useState<string | null>(null);
  return (
    <DocPage
      title="TimePicker"
      description="时间选择（24 小时制）：左列选小时，右列选分钟，选完分钟后关闭。分钟的间隔用 minuteStep 调整。值是 HH:mm 字符串，方便直接存储与提交。"
      demo={
        <div className="flex w-full max-w-xs flex-col gap-3">
          <TimePicker value={a} onValueChange={setA} />
          <TimePicker value={b} onValueChange={setB} minuteStep={15} placeholder="每 15 分钟" />
        </div>
      }
      demoCode={`const [a, setA] = useState<string | null>("09:30");
  const [b, setB] = useState<string | null>(null);

<div className="flex w-full max-w-xs flex-col gap-3"><TimePicker value={a} onValueChange={setA} /><TimePicker value={b} onValueChange={setB} minuteStep={15} placeholder="每 15 分钟" /></div>`}
      code={`<TimePicker value={time} onValueChange={setTime} minuteStep={15} />`}
      props={[
        { name: 'value / onValueChange', type: 'string | null / (value: string) => void', desc: '"HH:mm"' },
        { name: 'minuteStep', type: 'number', def: '5', desc: '分钟间隔' },
        { name: 'placeholder / invalid', type: 'string / boolean', desc: '占位与错误态' },
      ]}
    />
  );
}
