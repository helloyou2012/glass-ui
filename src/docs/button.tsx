import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../components/ui';
import { DocPage } from './DocPage';

export default function ButtonDoc() {
  return (
    <DocPage
      title="Button"
      description="基于 Base UI Button，带按压弹性动效。尺寸规范：sm 28px、md 32px（默认）、lg 40px，工具栏内嵌按钮 24px；纯图标按钮宽高相等，且必须提供 aria-label。高度随主题密度设置变化。"
      demo={
        <>
          <Button icon={<Plus className="size-3.5" />}>新建项目</Button>
          <Button variant="glass">玻璃</Button>
          <Button variant="ghost">幽灵</Button>
          <Button variant="danger" icon={<Trash2 className="size-3.5" />}>
            删除
          </Button>
          <Button size="sm">小号</Button>
          <Button size="lg">大号</Button>
          <Button size="sm" variant="glass" aria-label="添加（小）" icon={<Plus className="size-3.5" />} />
          <Button variant="glass" aria-label="添加" icon={<Plus className="size-4" />} />
          <Button size="lg" variant="glass" aria-label="添加（大）" icon={<Plus className="size-4" />} />
          <Button loading>保存中</Button>
          <Button disabled>禁用</Button>
        </>
      }
      demoCode={`<Button icon={<Plus className="size-3.5" />}>新建项目</Button>
<Button variant="glass">玻璃</Button>
<Button variant="ghost">幽灵</Button>
<Button variant="danger" icon={<Trash2 className="size-3.5" />}>
  删除
</Button>
<Button size="sm">小号</Button>
<Button size="lg">大号</Button>
<Button variant="glass" aria-label="添加" icon={<Plus className="size-4" />} />
<Button loading>保存中</Button>
<Button disabled>禁用</Button>`}
      code={`import { Button } from "./components/ui";

<Button variant="primary" icon={<Plus />}>新建项目</Button>
<Button variant="glass" size="sm">玻璃</Button>
<Button loading>保存中</Button>`}
      props={[
        { name: 'variant', type: '"primary" | "glass" | "ghost" | "danger"', def: '"primary"', desc: '视觉变体' },
        { name: 'size', type: '"sm" | "md" | "lg"', def: '"md"', desc: '尺寸' },
        { name: 'loading', type: 'boolean', def: 'false', desc: '显示加载图标并禁用点击' },
        { name: 'icon', type: 'ReactNode', desc: '文字前的图标' },
        { name: 'iconOnly', type: 'boolean', def: '自动', desc: '正方形纯图标按钮' },
        { name: 'disabled', type: 'boolean', def: 'false', desc: '禁用按钮' },
      ]}
    />
  );
}
