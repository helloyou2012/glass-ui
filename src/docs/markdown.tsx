import { Markdown } from '../components/ui';
import { DocPage } from './DocPage';

const sample = `### 渲染模型输出

支持 **GFM** 表格、任务列表与[链接](https://github.com/helloyou2012/glass-ui)。

- [x] 标题与列表
- [ ] 你的下一步

| 语法 | 效果 |
| --- | --- |
| \`代码\` | 行内代码 |

> 不解析原始 HTML，可直接渲染用户输入与模型输出。

\`\`\`ts
export const greet = (name: string) => \`你好，\${name}\`;
\`\`\`

行内公式 $E = mc^2$，块级公式：

$$
\\int_0^1 x^2\\,dx = \\frac{1}{3}
$$

\`\`\`mermaid
graph LR
  A[提问] --> B{需要检索?}
  B -->|是| C[检索] --> D[回答]
  B -->|否| D
\`\`\``;

export default function MarkdownDoc() {
  return (
    <DocPage
      title="Markdown"
      description="GFM、代码高亮与复制、KaTeX 公式、Mermaid 图表（复制源码、下载 SVG/PNG）、表格复制与下载 CSV。公式和图表按需加载。不解析原始 HTML、拦截危险链接，适合直接渲染模型输出。"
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
