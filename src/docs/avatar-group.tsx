import { AvatarGroup } from '../components/ui';
import { DocPage } from './DocPage';

const people = ['林晓', '陈默', '王岚', '赵宁', '周远', '孙悦'].map((name) => ({ name }));

export default function AvatarGroupDoc() {
  return (
    <DocPage
      title="AvatarGroup"
      description="头像组：重叠排列，超出 max 的折叠为 +N。整组有一个包含全部成员姓名的可访问名称，所以折叠起来的人屏幕阅读器也能读到。"
      demo={
        <>
          <AvatarGroup people={people} />
          <AvatarGroup people={people} max={3} size="sm" />
          <AvatarGroup people={people.slice(0, 3)} size="lg" />
        </>
      }
      demoCode={`const people = ["林晓", "陈默", "王岚", "赵宁", "周远", "孙悦"].map((name) => ({ name }));

<><AvatarGroup people={people} /><AvatarGroup people={people} max={3} size="sm" /><AvatarGroup people={people.slice(0, 3)} size="lg" /></>`}
      code={`<AvatarGroup people={[{ name: "林晓" }, { name: "陈默", src: "/b.png" }]} max={4} />`}
      props={[
        { name: 'people', type: '{ name; src? }[]', desc: '成员' },
        { name: 'max', type: 'number', def: '4', desc: '最多显示几个，其余折叠为 +N' },
        { name: 'size', type: '"sm" | "md" | "lg"', def: '"md"', desc: '尺寸' },
      ]}
    />
  );
}
