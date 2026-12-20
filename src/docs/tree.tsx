import { File, Folder } from 'lucide-react';
import { useState } from 'react';
import { Tree } from '../components/ui';
import { DocPage } from './DocPage';

const nodes = [
  {
    id: 'src',
    label: 'src',
    icon: <Folder />,
    children: [
      { id: 'app', label: 'App.tsx', icon: <File /> },
      {
        id: 'components',
        label: 'components',
        icon: <Folder />,
        children: [
          { id: 'button', label: 'button.tsx', icon: <File /> },
          { id: 'dialog', label: 'dialog.tsx', icon: <File /> },
        ],
      },
      { id: 'styles', label: 'styles.css', icon: <File /> },
    ],
  },
  { id: 'pkg', label: 'package.json', icon: <File /> },
  { id: 'readme', label: 'README.md', icon: <File /> },
];

export default function TreeDoc() {
  const [sel, setSel] = useState<string | null>('button');
  return (
    <DocPage
      title="Tree"
      description="树形列表，用于文件目录、组织结构。符合 ARIA tree 的键盘约定：↑↓ 移动，→ 展开或进入子节点，← 收起或回到父节点，Enter 选择。"
      demo={
        <div className="w-full max-w-xs">
          <Tree nodes={nodes} defaultExpanded={['src', 'components']} selected={sel} onSelect={setSel} />
          <p className="mt-3 text-xs text-muted">已选：{sel}</p>
        </div>
      }
      demoCode={`const nodes = [
  {
    id: "src",
    label: "src",
    icon: <Folder />,
    children: [
      { id: "app", label: "App.tsx", icon: <File /> },
      {
        id: "components",
        label: "components",
        icon: <Folder />,
        children: [
          { id: "button", label: "button.tsx", icon: <File /> },
          { id: "dialog", label: "dialog.tsx", icon: <File /> },
        ],
      },
      { id: "styles", label: "styles.css", icon: <File /> },
    ],
  },
  { id: "pkg", label: "package.json", icon: <File /> },
  { id: "readme", label: "README.md", icon: <File /> },
];

const [sel, setSel] = useState<string | null>("button");

<div className="w-full max-w-xs">
  <Tree nodes={nodes} defaultExpanded={["src", "components"]} selected={sel} onSelect={setSel} />
  <p className="mt-3 text-xs text-muted">已选：{sel}</p>
</div>`}
      code={`<Tree nodes={nodes} defaultExpanded={["src"]} selected={id} onSelect={setId} />`}
      props={[
        { name: 'nodes', type: '{ id; label; icon?; children? }[]', desc: '树数据' },
        { name: 'defaultExpanded', type: 'string[]', desc: '默认展开的节点 id' },
        { name: 'selected / onSelect', type: 'string | null / (id) => void', desc: '当前选中项与回调' },
      ]}
    />
  );
}
