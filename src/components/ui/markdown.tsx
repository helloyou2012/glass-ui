import { isValidElement, type ReactNode, useEffect, useState } from 'react';
import ReactMarkdown, { type Options } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { cn } from '../../lib/cn';
import { normalizeMath } from '../../lib/markdown-utils';
import { CodeBlock } from './code-block';
import { CopyButton } from './copy-button';
import { MarkdownBlock } from './markdown-block';
import { MarkdownCell } from './markdown-cell';
import { MarkdownTable } from './markdown-table';
import { Mermaid } from './mermaid';
import { Tooltip } from './tooltip';

type Plugins = NonNullable<Options['rehypePlugins']>;
let katexPlugin: Plugins | null = null;

/** KaTeX 体积大，内容里出现公式时才加载 */
function useKatex(needed: boolean) {
  const [plugins, setPlugins] = useState<Plugins>(katexPlugin ?? []);
  useEffect(() => {
    if (!needed || plugins.length) return;
    let alive = true;
    Promise.all([import('rehype-katex'), import('katex/dist/katex.min.css')])
      .then(([m]) => {
        katexPlugin = [m.default];
        if (alive) setPlugins(katexPlugin);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [needed, plugins]);
  return plugins;
}

const textOf = (node: ReactNode): string =>
  Array.isArray(node) ? node.map(textOf).join('') : typeof node === 'string' ? node : '';

const components: Options['components'] = {
  a: ({ node: _, href = '', ...p }) =>
    href.startsWith('#') ? (
      // 页内锚点（脚注）只滚动，不改地址栏，避免打乱宿主应用的路由
      <a
        {...p}
        href={href}
        onClick={(e) => {
          e.preventDefault();
          e.currentTarget
            .closest('.gl-prose')
            ?.querySelector(`[id="${href.slice(1)}"]`)
            ?.scrollIntoView({ block: 'center' });
        }}
      />
    ) : (
      <a {...p} href={href} target="_blank" rel="noreferrer noopener" />
    ),
  table: ({ node: _, ...p }) => <MarkdownTable {...p} />,
  th: ({ node: _, children, ...p }) => (
    <th {...p}>
      <MarkdownCell>{children}</MarkdownCell>
    </th>
  ),
  td: ({ node: _, children, ...p }) => (
    <td {...p}>
      <MarkdownCell>{children}</MarkdownCell>
    </td>
  ),
  pre: ({ children }) => {
    if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) return <pre>{children}</pre>;
    const lang = /language-([\w+-]+)/.exec(children.props.className ?? '')?.[1] ?? 'text';
    const code = textOf(children.props.children).replace(/\n$/, '');
    if (lang === 'mermaid') return <Mermaid code={code} />;
    return (
      <MarkdownBlock
        title={lang}
        actions={
          <Tooltip content="复制代码">
            <CopyButton value={code} label="复制代码" />
          </Tooltip>
        }
      >
        <CodeBlock code={code} lang={lang} copyable={false} />
      </MarkdownBlock>
    );
  },
};

/** Markdown 渲染：GFM、代码高亮、公式、Mermaid、表格导出。不解析原始 HTML，可直接用于用户输入与模型输出 */
export function Markdown({ children, className }: { children: string; className?: string }) {
  const source = normalizeMath(children);
  const katex = useKatex(source.includes('$'));
  return (
    <div className={cn('gl-prose', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={katex} components={components}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
