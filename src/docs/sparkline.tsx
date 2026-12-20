import { Sparkline } from '../components/ui';
import { DocPage } from './DocPage';

const data = [42, 44, 43, 47, 46, 49, 48, 45, 47, 51, 50, 53, 52, 55, 51, 49, 52, 54];

export default function SparklineDoc() {
  return (
    <DocPage
      title="Sparkline"
      description="无依赖的 SVG 迷你折线图，使用 currentColor，可用 text-* 类换色。"
      demo={
        <div className="grid w-full gap-6 sm:grid-cols-2">
          <Sparkline data={data} height={64} />
          <Sparkline data={data} height={64} fill={false} className="text-success" />
        </div>
      }
      demoCode={`const data = [42, 44, 43, 47, 46, 49, 48, 45, 47, 51, 50, 53, 52, 55, 51, 49, 52, 54];

<div className="grid w-full gap-6 sm:grid-cols-2">
  <Sparkline data={data} height={64} />
  <Sparkline data={data} height={64} fill={false} className="text-success" />
</div>`}
      code={`<Sparkline data={[42, 44, 47, 51]} height={64} />
<Sparkline data={data} fill={false} className="text-success" />`}
      props={[
        { name: 'data', type: 'number[]', desc: '数据点，至少 2 个' },
        { name: 'min / max', type: 'number', desc: '纵轴范围，默认取数据极值' },
        { name: 'height', type: 'number', def: '48', desc: '高度（px）' },
        { name: 'fill', type: 'boolean', def: 'true', desc: '折线下方渐变填充' },
      ]}
    />
  );
}
