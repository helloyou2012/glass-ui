import { useState } from 'react';
import { MarkdownEditor } from '../components/ui';
import { DocPage } from './DocPage';

const sample = `## Glass UI

支持 **GFM**：[链接](https://github.com/helloyou2012/glass-ui)、任务列表和表格。

- [x] 工具栏与快捷键
- [ ] 你的下一步

| 快捷键 | 作用 |
| --- | --- |
| ⌘/Ctrl+B | 粗体 |
`;

function Demo() {
  const [value, setValue] = useState(sample);
  return <MarkdownEditor className="w-full" defaultMode="split" value={value} onChange={setValue} />;
}

export default function MarkdownEditorDoc() {
  return (
    <DocPage
      title="MarkdownEditor"
      description="基于 CodeMirror 6 的 Markdown 编辑器：工具栏、快捷键、编辑 / 分屏 / 预览三种视图。预览不解析原始 HTML。"
      demo={<Demo />}
      demoCode={`const [value, setValue] = useState("## 标题");

<MarkdownEditor defaultMode="split" value={value} onChange={setValue} />`}
      code={`<MarkdownEditor value={value} onChange={setValue} onSave={save} />`}
      props={[
        { name: 'value / defaultValue / onChange', type: 'string', desc: '受控或非受控' },
        { name: 'onSave', type: '(value) => void', desc: '⌘/Ctrl+S' },
        { name: 'defaultMode', type: "'edit' | 'split' | 'preview'", desc: '初始视图' },
        { name: 'readOnly / height / placeholder', type: '—', desc: '只读、高度、占位文字' },
      ]}
    />
  );
}
