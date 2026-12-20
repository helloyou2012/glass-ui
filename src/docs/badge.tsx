import { Badge } from '../components/ui';
import { DocPage } from './DocPage';

export default function BadgeDoc() {
  return (
    <DocPage
      title="Badge"
      description="用于状态、标签与计数的小型胶囊。"
      demo={
        <>
          <Badge>草稿</Badge>
          <Badge tone="blue">进行中</Badge>
          <Badge tone="amber">待审核</Badge>
          <Badge tone="green">已完成</Badge>
          <Badge tone="red">已阻塞</Badge>
        </>
      }
      demoCode={`<Badge>草稿</Badge>
<Badge tone="blue">进行中</Badge>
<Badge tone="amber">待审核</Badge>
<Badge tone="green">已完成</Badge>
<Badge tone="red">已阻塞</Badge>`}
      code={`<Badge tone="blue">进行中</Badge>`}
      props={[
        {
          name: 'tone',
          type: '"neutral" | "blue" | "green" | "amber" | "red"',
          def: '"neutral"',
          desc: '颜色语义',
        },
      ]}
    />
  );
}
