import { Markdown } from '../components/ui';
import { DocPage } from './DocPage';

const sample = `### 渲染模型输出

支持 **GFM** 表格、任务列表与[链接](https://github.com/helloyou2012/glass-ui)。

- [x] 标题与列表
- [ ] 你的下一步

| 语法 | 效果 |
| --- | --- |
| \`代码\` | 行内代码 |

> 不解析原始 HTML，可直接渲染用户输入与模型输出。`;

export default function MarkdownDoc() {
  return (
    <DocPage
      title="Markdown"
      description="基于 react-markdown 与 remark-gfm 的 Markdown 渲染，使用 gl-prose 排版样式。不解析原始 HTML、拦截危险链接，适合直接渲染模型输出。"
      demo={
        <div className="w-full max-w-xl text-sm">
          <Markdown>{sample}</Markdown>
        </div>
      }
      demoCode={`const md = "### 渲染模型输出\\n\\n支持 **GFM** 表格、任务列表与[链接](https://example.com)。";

<div className="text-sm">
  <Markdown>{md}</Markdown>
</div>`}
      code={`import { Markdown } from "./components/ui";

<Markdown>{answer}</Markdown>`}
      props={[
        { name: 'children', type: 'string', desc: 'Markdown 文本' },
        { name: 'className', type: 'string', desc: '额外样式' },
      ]}
    />
  );
}
