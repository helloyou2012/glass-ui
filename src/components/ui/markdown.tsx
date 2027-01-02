import {
  createContext,
  Fragment,
  isValidElement,
  memo,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import ReactMarkdown, { type Options } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { cn } from '../../lib/cn';
import { completeMarkdown, splitBlocks } from '../../lib/markdown-stream';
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
        // 公式没收完时用弱化颜色显示原文，而不是红色报错
        katexPlugin = [[m.default, { errorColor: 'var(--muted)' }]];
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

/** 代码围栏尚未闭合：图表先按源码显示 */
const Pending = createContext(false);

function Fence({ lang, code }: { lang: string; code: string }) {
  const pending = useContext(Pending);
  if (lang === 'mermaid' && !pending) return <Mermaid code={code} />;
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
}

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
    return <Fence lang={lang} code={code} />;
  },
};

/** 单个块；内容不变时跳过解析 */
const Chunk = memo(function Chunk({ text, katex }: { text: string; katex: Plugins }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={katex} components={components}>
      {text}
    </ReactMarkdown>
  );
});

export interface MarkdownProps {
  children: string;
  className?: string;
  /** 内容正在流式追加：分块缓存、补全未闭合语法并显示光标 */
  streaming?: boolean;
}

/** Markdown 渲染：GFM、代码高亮、公式、Mermaid、表格导出。不解析原始 HTML，可直接用于用户输入与模型输出 */
export function Markdown({ children, className, streaming = false }: MarkdownProps) {
  const source = normalizeMath(children);
  const katex = useKatex(source.includes('$'));
  // 流式结束后仍按块渲染，避免整体重挂载导致图表重画、收起状态丢失
  const chunked = useRef(streaming);
  if (streaming) chunked.current = true;
  const blocks = chunked.current ? splitBlocks(source) : [source];
  return (
    <div className={cn('gl-prose', streaming && 'gl-streaming', className)} aria-busy={streaming || undefined}>
      {blocks.map((block, i) => {
        const tail = streaming && i === blocks.length - 1 ? completeMarkdown(block) : null;
        const content = (
          <Pending value={!!tail?.openFence}>
            <Chunk text={tail?.text ?? block} katex={katex} />
          </Pending>
        );
        // 非流式时不加包装元素，保持原有排版选择器生效
        if (!chunked.current) return <Fragment key="all">{content}</Fragment>;
        return (
          // 流式内容只追加，块顺序不变，所以用下标作 key
          <div key={i} className="gl-chunk">
            {content}
          </div>
        );
      })}
    </div>
  );
}
