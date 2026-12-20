import { Card, Skeleton } from '../components/ui';
import { DocPage } from './DocPage';

export default function SkeletonDoc() {
  return (
    <DocPage
      title="Skeleton"
      description="内容加载时的占位块，通过 className 控制尺寸与形状。"
      demo={
        <Card className="flex w-72 gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </Card>
      }
      demoCode={`<Card className="flex w-72 gap-3">
  <Skeleton className="size-10 rounded-full" />
  <div className="flex-1 space-y-2">
    <Skeleton className="h-3 w-2/3" />
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-4/5" />
  </div>
</Card>`}
      code={`<Skeleton className="h-3 w-2/3" />
<Skeleton className="size-10 rounded-full" />`}
      props={[{ name: 'className', type: 'string', desc: '设置宽高与圆角' }]}
    />
  );
}
