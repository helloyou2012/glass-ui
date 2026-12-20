import { Separator } from '../components/ui';
import { DocPage } from './DocPage';

export default function SeparatorDoc() {
  return (
    <DocPage
      title="Separator"
      description="发丝细分隔线，支持水平与垂直。代替卡片之间的边框来划分区块。"
      demo={
        <div className="w-full max-w-sm">
          <div className="text-[13px]">概览</div>
          <Separator className="my-3" />
          <div className="flex h-5 items-center gap-3 text-[13px] text-muted">
            项目
            <Separator orientation="vertical" />
            成员
            <Separator orientation="vertical" />
            设置
          </div>
        </div>
      }
      demoCode={`<div className="w-full max-w-sm">
  <div className="text-[13px]">概览</div>
  <Separator className="my-3" />
  <div className="flex h-5 items-center gap-3 text-[13px] text-muted">
    项目
    <Separator orientation="vertical" />
    成员
    <Separator orientation="vertical" />
    设置
  </div>
</div>`}
      code={`<Separator />
<Separator orientation="vertical" className="h-5" />`}
      props={[{ name: 'orientation', type: '"horizontal" | "vertical"', def: '"horizontal"', desc: '方向' }]}
    />
  );
}
