import { useState } from 'react';
import { DatePicker } from '../components/ui';
import { DocPage } from './DocPage';

export default function DatePickerDoc() {
  const [d, setD] = useState<Date | null>(null);
  return (
    <DocPage
      title="DatePicker"
      description="点击输入框弹出不透明的日历浮层，选择后自动关闭。"
      demo={
        <div className="w-full max-w-xs">
          <DatePicker value={d} onValueChange={setD} />
        </div>
      }
      demoCode={`const [d, setD] = useState<Date | null>(null);

<div className="w-full max-w-xs">
  <DatePicker value={d} onValueChange={setD} />
</div>`}
      code={`<DatePicker value={date} onValueChange={setDate} placeholder="选择截止日期" />`}
      props={[
        { name: 'value', type: 'Date | null', desc: '当前日期' },
        { name: 'onValueChange', type: '(date: Date) => void', desc: '选择回调' },
        { name: 'min / max', type: 'Date', desc: '可选范围' },
        { name: 'placeholder', type: 'string', def: '"选择日期"', desc: '占位文案' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态' },
      ]}
    />
  );
}
