import { Stat } from '../components/ui';
import { DocPage } from './DocPage';

export default function StatDoc() {
  return (
    <DocPage
      title="Stat"
      description="大号数值 + 小号单位，适合仪表盘和概览。"
      demo={
        <>
          <Stat label="左风扇" value="2830" unit="rpm" size="lg" />
          <Stat label="内存" value="34.8" unit="GB / 128 GB" />
          <Stat label="功耗" value="42" unit="W" align="right" />
        </>
      }
      demoCode={`<Stat label="左风扇" value="2830" unit="rpm" size="lg" />
<Stat label="内存" value="34.8" unit="GB / 128 GB" />
<Stat label="功耗" value="42" unit="W" align="right" />`}
      code={`<Stat label="左风扇" value="2830" unit="rpm" size="lg" />`}
      props={[
        { name: 'value', type: 'ReactNode', desc: '数值' },
        { name: 'unit / label', type: 'ReactNode', desc: '单位与说明' },
        { name: 'size', type: '"md" | "lg"', def: '"md"', desc: '字号' },
        { name: 'align', type: '"left" | "right"', def: '"left"', desc: '对齐' },
      ]}
    />
  );
}
