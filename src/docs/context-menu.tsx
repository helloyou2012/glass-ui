import { Copy, Pencil, Share2, Trash2 } from 'lucide-react';
import { ContextMenu } from '../components/ui';
import { DocPage } from './DocPage';

export default function ContextMenuDoc() {
  return (
    <DocPage
      title="ContextMenu"
      description="右键（触屏上长按）触发的菜单，条目配置与 Menu 相同。"
      demo={
        <ContextMenu
          className="glass flex h-32 w-full max-w-sm items-center justify-center rounded-xl text-[13px] text-muted"
          items={[
            { label: '重命名', icon: <Pencil /> },
            { label: '创建副本', icon: <Copy /> },
            { label: '分享', icon: <Share2 /> },
            'separator',
            { label: '删除', icon: <Trash2 />, danger: true },
          ]}
        >
          在此区域右键或长按
        </ContextMenu>
      }
      demoCode={`<ContextMenu
  className="glass flex h-32 w-full max-w-sm items-center justify-center rounded-xl text-[13px] text-muted"
  items={[
    { label: "重命名", icon: <Pencil /> },
    { label: "创建副本", icon: <Copy /> },
    { label: "分享", icon: <Share2 /> },
    "separator",
    { label: "删除", icon: <Trash2 />, danger: true },
  ]}
>
  在此区域右键或长按
</ContextMenu>`}
      code={`<ContextMenu items={[{ label: "重命名", icon: <Pencil /> }, "separator", { label: "删除", danger: true }]}>
  <div>在此区域右键</div>
</ContextMenu>`}
      props={[
        { name: 'items', type: '(MenuEntry | "separator")[]', desc: 'label / icon / danger / disabled / onSelect' },
        { name: 'className', type: 'string', desc: '触发区域样式' },
      ]}
    />
  );
}
