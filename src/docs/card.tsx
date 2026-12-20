import { Badge, Card, CardDescription, CardTitle } from '../components/ui';
import { DocPage } from './DocPage';

export default function CardDoc() {
  return (
    <DocPage
      title="Card"
      description="玻璃容器。strong 提升不透明度用于浮层，interactive 开启悬浮上移动效。"
      demo={
        <>
          <Card className="w-56">
            <CardTitle>发布计划</CardTitle>
            <CardDescription>下周二完成 Beta 发布。</CardDescription>
          </Card>
          <Card interactive className="w-56">
            <div className="flex items-center justify-between">
              <CardTitle>可交互卡片</CardTitle>
              <Badge tone="blue">New</Badge>
            </div>
            <CardDescription>悬浮时轻微上移。</CardDescription>
          </Card>
          <Card strong className="w-56">
            <CardTitle>强玻璃</CardTitle>
            <CardDescription>更高的不透明度。</CardDescription>
          </Card>
        </>
      }
      demoCode={`<Card className="w-56">
  <CardTitle>发布计划</CardTitle>
  <CardDescription>下周二完成 Beta 发布。</CardDescription>
</Card>
<Card interactive className="w-56">
  <div className="flex items-center justify-between">
    <CardTitle>可交互卡片</CardTitle>
    <Badge tone="blue">New</Badge>
  </div>
  <CardDescription>悬浮时轻微上移。</CardDescription>
</Card>
<Card strong className="w-56">
  <CardTitle>强玻璃</CardTitle>
  <CardDescription>更高的不透明度。</CardDescription>
</Card>`}
      code={`<Card interactive>
  <CardTitle>标题</CardTitle>
  <CardDescription>描述</CardDescription>
</Card>`}
      props={[
        { name: 'interactive', type: 'boolean', def: 'false', desc: '悬浮上移 + 指针样式' },
        { name: 'strong', type: 'boolean', def: 'false', desc: '使用 glass-strong 背景' },
      ]}
    />
  );
}
