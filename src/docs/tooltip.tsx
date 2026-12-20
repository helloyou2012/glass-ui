import { Info, Settings } from 'lucide-react';
import { Button, Tooltip } from '../components/ui';
import { DocPage } from './DocPage';

export default function TooltipDoc() {
  return (
    <DocPage
      title="Tooltip"
      description="基于 Base UI Tooltip，始终为暗色无边框样式，默认带箭头。应用根部需包裹 TooltipProvider。"
      demo={
        <>
          <Tooltip content="打开设置">
            <Button variant="glass" icon={<Settings className="size-3.5" />}>
              设置
            </Button>
          </Tooltip>
          <Tooltip content="下方提示" side="bottom">
            <Button variant="ghost" icon={<Info className="size-3.5" />}>
              底部
            </Button>
          </Tooltip>
          <Tooltip content="右侧提示" side="right">
            <Button variant="ghost">右侧</Button>
          </Tooltip>
          <Tooltip content="无箭头提示" arrow={false}>
            <Button variant="ghost">无箭头</Button>
          </Tooltip>
        </>
      }
      demoCode={`<Tooltip content="打开设置">
  <Button variant="glass" icon={<Settings className="size-3.5" />}>
    设置
  </Button>
</Tooltip>
<Tooltip content="下方提示" side="bottom">
  <Button variant="ghost" icon={<Info className="size-3.5" />}>
    底部
  </Button>
</Tooltip>
<Tooltip content="右侧提示" side="right">
  <Button variant="ghost">右侧</Button>
</Tooltip>
<Tooltip content="无箭头提示" arrow={false}>
  <Button variant="ghost">无箭头</Button>
</Tooltip>`}
      code={`<TooltipProvider>
  <Tooltip content="打开设置" side="top">
    <Button>设置</Button>
  </Tooltip>
</TooltipProvider>

{/* 关闭箭头 */}
<Tooltip content="提示" arrow={false}>
  <Button>按钮</Button>
</Tooltip>`}
      props={[
        { name: 'content', type: 'ReactNode', desc: '提示内容' },
        { name: 'side', type: '"top" | "bottom" | "left" | "right"', def: '"top"', desc: '弹出方向' },
        { name: 'arrow', type: 'boolean', def: 'true', desc: '是否显示箭头' },
        { name: 'children', type: 'ReactElement', desc: '触发元素（须可接收 ref）' },
      ]}
    />
  );
}
