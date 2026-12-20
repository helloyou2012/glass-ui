import { Button, Input, Sheet, SheetClose, Textarea } from '../components/ui';
import { DocPage } from './DocPage';

export default function SheetDoc() {
  return (
    <DocPage
      title="Sheet"
      description="从屏幕边缘滑入的抽屉，用于详情、编辑等次级任务。基于 Base UI Dialog，焦点锁定，Esc 或点击遮罩关闭。"
      demo={(['right', 'left', 'bottom'] as const).map((side) => (
        <Sheet
          key={side}
          side={side}
          trigger={<Button variant="glass">从{{ right: '右侧', left: '左侧', bottom: '底部' }[side]}打开</Button>}
          title="编辑问题"
          description="修改后点击保存即可同步给团队。"
          footer={
            <>
              <SheetClose render={<Button variant="ghost" />}>取消</SheetClose>
              <SheetClose render={<Button />}>保存</SheetClose>
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <Input defaultValue="重构登录流程" />
            <Textarea placeholder="补充说明…" rows={5} />
          </div>
        </Sheet>
      ))}
      demoCode={`{["right", "left", "bottom"].map((side) => (
  <Sheet
    key={side}
    side={side}
    trigger={<Button variant="glass">从{{ right: "右侧", left: "左侧", bottom: "底部" }[side]}打开</Button>}
    title="编辑问题"
    description="修改后点击保存即可同步给团队。"
    footer={
      <>
        <SheetClose render={<Button variant="ghost" />}>取消</SheetClose>
        <SheetClose render={<Button />}>保存</SheetClose>
      </>
    }
  >
    <div className="flex flex-col gap-3">
      <Input defaultValue="重构登录流程" />
      <Textarea placeholder="补充说明…" rows={5} />
    </div>
  </Sheet>
))}`}
      code={`<Sheet
  side="right"
  trigger={<Button>编辑</Button>}
  title="编辑问题"
  footer={<SheetClose render={<Button />}>保存</SheetClose>}
>
  …
</Sheet>`}
      props={[
        { name: 'side', type: '"right" | "left" | "bottom"', def: '"right"', desc: '滑入方向' },
        { name: 'trigger', type: 'ReactElement', desc: '触发元素' },
        { name: 'title / description', type: 'ReactNode', desc: '标题与说明' },
        { name: 'footer', type: 'ReactNode', desc: '底部操作区' },
        { name: 'open / onOpenChange', type: 'boolean / fn', desc: '受控模式，可选' },
      ]}
    />
  );
}
