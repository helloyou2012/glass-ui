import { Avatar } from '../components/ui';
import { DocPage } from './DocPage';

export default function AvatarDoc() {
  return (
    <DocPage
      title="Avatar"
      description="基于 Base UI Avatar。图片加载失败或未提供时显示姓名首字。"
      demo={
        <>
          <Avatar name="林晓" size="sm" />
          <Avatar name="陈默" />
          <Avatar name="Alex" size="lg" />
          <Avatar name="坏链接" src="https://invalid.example/x.png" />
        </>
      }
      demoCode={`<Avatar name="林晓" size="sm" />
<Avatar name="陈默" />
<Avatar name="Alex" size="lg" />
<Avatar name="坏链接" src="https://invalid.example/x.png" />`}
      code={`<Avatar name="林晓" src="/me.png" size="lg" />`}
      props={[
        { name: 'name', type: 'string', desc: '姓名，用于 alt 与回退首字' },
        { name: 'src', type: 'string', desc: '图片地址' },
        { name: 'size', type: '"sm" | "md" | "lg"', def: '"md"', desc: '尺寸' },
      ]}
    />
  );
}
