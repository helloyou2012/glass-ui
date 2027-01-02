import { useEffect, useState } from 'react';
import { Button, Markdown, Segmented } from '../components/ui';
import { DocPage } from './DocPage';
import raw from './markdown-sample.md?raw';
import image from './markdown-sample.svg?url&no-inline';

const sample = raw.replace('__IMAGE__', image);

function Demo() {
  const [view, setView] = useState('preview');
  // null 表示未在播放
  const [length, setLength] = useState<number | null>(null);
  const streaming = length !== null && length < sample.length;

  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setLength((n) => (n === null ? n : n + 12)), 40);
    return () => clearInterval(timer);
  }, [streaming]);
  return (
    <div className="w-full max-w-2xl space-y-3 text-sm">
      <Segmented
        size="sm"
        aria-label="样例视图"
        value={view}
        onValueChange={setView}
        options={[
          { value: 'preview', label: '渲染效果' },
          { value: 'source', label: '源码' },
        ]}
      />
      <Button
        variant="glass"
        size="sm"
        className="ml-2"
        onClick={() => {
          setView('preview');
          setLength(streaming ? null : 0);
        }}
      >
        {streaming ? '停止' : '模拟流式输出'}
      </Button>
      {view === 'preview' ? (
        <Markdown key={length === null ? 'static' : 'stream'} streaming={streaming}>
          {length === null ? sample : sample.slice(0, length)}
        </Markdown>
      ) : (
        <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs">{sample}</pre>
      )}
    </div>
  );
}

export default function MarkdownDoc() {
  return (
    <DocPage
      title="Markdown"
      description="GFM、代码高亮与复制、KaTeX 公式、Mermaid 图表（复制源码、下载 SVG/PNG）、表格复制与下载 CSV。公式和图表按需加载。"
      demo={<Demo />}
      demoCode={`const md = "## 标题\\n\\n支持 **GFM**、公式 $E=mc^2$ 与脚注[^1]。\\n\\n[^1]: 说明";

<div className="text-sm">
  <Markdown>{md}</Markdown>
</div>`}
      code={`import { Markdown } from "./components/ui";

<Markdown>{answer}</Markdown>`}
      props={[
        { name: 'children', type: 'string', desc: 'Markdown 文本' },
        { name: 'streaming', type: 'boolean', desc: '流式追加中：分块缓存、补全语法、显示光标' },
        { name: 'className', type: 'string', desc: '额外样式' },
      ]}
    />
  );
}
