import { ResizablePanels } from '../components/ui';
import { DocPage } from './DocPage';

const Pane = ({ t }: { t: string }) => <div className="p-4 text-[13px] text-muted">{t}</div>;

export default function ResizableDoc() {
  return (
    <DocPage
      title="ResizablePanels"
      description="可拖拽调整的分栏，水平或垂直。分隔条可聚焦，用方向键调整（Shift 加速），带 role=separator 与 aria-valuenow。"
      demo={
        <div className="glass h-64 w-full overflow-hidden rounded-xl">
          <ResizablePanels defaultSizes={[30, 70]} minSize={15} className="h-full">
            <Pane t="侧栏：拖动中间的分隔线" />
            <ResizablePanels direction="vertical" className="h-full">
              <Pane t="上方面板" />
              <Pane t="下方面板（垂直分栏）" />
            </ResizablePanels>
          </ResizablePanels>
        </div>
      }
      demoCode={`const Pane = ({ t }: { t: string }) => <div className="p-4 text-[13px] text-muted">{t}</div>;

<div className="glass h-64 w-full overflow-hidden rounded-xl">
  <ResizablePanels defaultSizes={[30, 70]} minSize={15} className="h-full">
    <Pane t="侧栏：拖动中间的分隔线" />
    <ResizablePanels direction="vertical" className="h-full">
      <Pane t="上方面板" />
      <Pane t="下方面板（垂直分栏）" />
    </ResizablePanels>
  </ResizablePanels>
</div>`}
      code={`<ResizablePanels defaultSizes={[30, 70]} minSize={15} className="h-full">
  <Sidebar />
  <Content />
</ResizablePanels>`}
      props={[
        { name: 'direction', type: '"horizontal" | "vertical"', def: '"horizontal"', desc: '排列方向' },
        { name: 'defaultSizes', type: 'number[]', desc: '初始占比（百分比，和为 100），默认平分' },
        { name: 'minSize', type: 'number', def: '10', desc: '每个面板最小占比（%）' },
        { name: 'className', type: 'string', desc: '需要设置高度（水平分栏）或宽度' },
      ]}
    />
  );
}
