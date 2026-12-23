import { useState } from 'react';
import { type DateRange, DateRangePicker } from '../components/ui';
import { DocPage } from './DocPage';

export default function DateRangePickerDoc() {
  const [r, setR] = useState<DateRange>();
  return (
    <DocPage
      title="DateRangePicker"
      description="日期区间选择：先点起点再点终点（点到起点之前会自动互换），悬停时预览区间，选满后自动关闭。左侧有“今天 / 近 7 天 / 近 30 天 / 本月”快捷项。"
      demo={
        <div className="w-full max-w-xs">
          <DateRangePicker value={r} onValueChange={setR} />
          <p className="mt-2 text-xs text-muted">
            {r?.from && r.to ? `${r.from.toLocaleDateString('zh-CN')} ~ ${r.to.toLocaleDateString('zh-CN')}` : '未选择'}
          </p>
        </div>
      }
      demoCode={`const [r, setR] = useState<DateRange>();

<div className="w-full max-w-xs"><DateRangePicker value={r} onValueChange={setR} /><p className="mt-2 text-xs text-muted">{r?.from && r.to ? \`\${r.from.toLocaleDateString("zh-CN")} ~ \${r.to.toLocaleDateString("zh-CN")}\` : "未选择"}</p></div>`}
      code={`const [range, setRange] = useState<DateRange>();
<DateRangePicker value={range} onValueChange={setRange} />

// 自定义快捷项；传 [] 隐藏
<DateRangePicker presets={[{ label: "上周", range: () => lastWeek() }]} />`}
      props={[
        { name: 'value', type: '{ from: Date | null; to: Date | null }', desc: '当前区间' },
        { name: 'onValueChange', type: '(range) => void', desc: '确定区间时回调' },
        { name: 'presets', type: '{ label; range: () => DateRange }[]', desc: '快捷项，默认 4 个，传 [] 隐藏' },
        { name: 'min / max / invalid', type: 'Date / Date / boolean', desc: '可选范围与错误态' },
      ]}
    />
  );
}
