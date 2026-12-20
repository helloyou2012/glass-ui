import dayjs from 'dayjs';
import { useState } from 'react';
import { Calendar } from '../components/ui';
import { DocPage } from './DocPage';

export default function CalendarDoc() {
  const [d, setD] = useState<Date | null>(new Date());
  const min = dayjs().subtract(7, 'day').toDate();
  return (
    <DocPage
      title="Calendar"
      description="基于 dayjs 的月历，周一为每周第一天，今天带细边框，支持最小 / 最大可选日期。"
      demo={
        <>
          <Calendar value={d} onValueChange={setD} />
          <div className="text-[13px] text-muted">
            已选：{d ? dayjs(d).format('YYYY-MM-DD') : '未选择'}
            <br />
            右侧日历禁用了 7 天前的日期
          </div>
          <Calendar value={d} onValueChange={setD} min={min} />
        </>
      }
      demoCode={`const [d, setD] = useState<Date | null>(new Date());
const min = dayjs().subtract(7, "day").toDate();

<Calendar value={d} onValueChange={setD} />
<div className="text-[13px] text-muted">
  已选：{d ? dayjs(d).format("YYYY-MM-DD") : "未选择"}
  <br />
  右侧日历禁用了 7 天前的日期
</div>
<Calendar value={d} onValueChange={setD} min={min} />`}
      code={`<Calendar value={date} onValueChange={setDate} min={dayjs().subtract(7, "day").toDate()} />`}
      props={[
        { name: 'value', type: 'Date | null', desc: '当前选中日期' },
        { name: 'onValueChange', type: '(date: Date) => void', desc: '选择回调' },
        { name: 'min / max', type: 'Date', desc: '可选范围，范围外的日期禁用' },
      ]}
    />
  );
}
