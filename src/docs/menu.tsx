import { ChevronDown, Copy, Pencil, Trash2 } from 'lucide-react';
import { Button, Menu } from '../components/ui';
import { DocPage } from './DocPage';

export default function MenuDoc() {
  return (
    <DocPage
      title="Menu"
      description="基于 Base UI Menu 的下拉菜单，支持键盘导航、分隔线与危险项。"
      demo={
        <Menu
          trigger={
            <Button variant="glass" icon={<ChevronDown className="size-3.5" />}>
              更多操作
            </Button>
          }
          items={[
            { label: '重命名', icon: <Pencil /> },
            { label: '创建副本', icon: <Copy /> },
            'separator',
            { label: '删除', icon: <Trash2 />, danger: true },
          ]}
        />
      }
      demoCode={`<Menu
  trigger={
    <Button variant="glass" icon={<ChevronDown className="size-3.5" />}>
      更多操作
    </Button>
  }
  items={[
    { label: "重命名", icon: <Pencil /> },
    { label: "创建副本", icon: <Copy /> },
    "separator",
    { label: "删除", icon: <Trash2 />, danger: true },
  ]}
/>`}
      code={`<Menu
  trigger={<Button variant="glass">更多操作</Button>}
  items={[
    { label: "重命名", icon: <Pencil />, onSelect: rename },
    "separator",
    { label: "删除", icon: <Trash2 />, danger: true },
  ]}
/>`}
      props={[
        { name: 'trigger', type: 'ReactElement', desc: '触发元素' },
        { name: 'items', type: '(MenuEntry | "separator")[]', desc: 'label / icon / danger / disabled / onSelect' },
      ]}
    />
  );
}
