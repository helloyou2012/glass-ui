import { BarMeter } from '../components/ui';
import { DocPage } from './DocPage';

export default function BarMeterDoc() {
  return (
    <DocPage
      title="BarMeter"
      description="柱状仪表，每根柱子一格，适合展示 CPU 核心负载等。"
      demo={
        <div className="w-full max-w-sm">
          <BarMeter values={[0.2, 0.35, 0.15, 0.5, 0.1, 0.3, 0.7, 0.9, 0.4, 0.25, 0.6, 0.8]} height={44} />
        </div>
      }
      demoCode={`<div className="w-full max-w-sm">
  <BarMeter values={[0.2, 0.35, 0.15, 0.5, 0.1, 0.3, 0.7, 0.9, 0.4, 0.25, 0.6, 0.8]} height={44} />
</div>`}
      code={`<BarMeter values={[0.2, 0.5, 0.9, 0.4]} height={44} />`}
      props={[
        { name: 'values', type: 'number[]', desc: '每根柱子的值（0–1）' },
        { name: 'height', type: 'number', def: '36', desc: '高度（px）' },
      ]}
    />
  );
}
