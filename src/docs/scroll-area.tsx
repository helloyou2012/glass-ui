import { ScrollArea, Separator } from '../components/ui';
import { DocPage } from './DocPage';

export default function ScrollAreaDoc() {
  return (
    <DocPage
      title="ScrollArea"
      description="自定义细滚动条，平时隐藏，悬停或滚动时出现，不占布局宽度。"
      demo={
        <ScrollArea className="glass h-52 w-full max-w-xs rounded-xl">
          <div className="p-3 text-[13px]">
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i}>
                <div className="py-2">更新日志 v1.{24 - i}.0</div>
                <Separator />
              </div>
            ))}
          </div>
        </ScrollArea>
      }
      demoCode={`<ScrollArea className="glass h-52 w-full max-w-xs rounded-xl">
  <div className="p-3 text-[13px]">
    {Array.from({ length: 24 }, (_, i) => (
      <div key={i}>
        <div className="py-2">更新日志 v1.{24 - i}.0</div>
        <Separator />
      </div>
    ))}
  </div>
</ScrollArea>`}
      code={`<ScrollArea className="h-52">
  {/* 长内容 */}
</ScrollArea>`}
      props={[{ name: 'className', type: 'string', desc: '必须设置高度（或最大高度）才会出现滚动' }]}
    />
  );
}
