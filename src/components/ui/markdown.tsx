import { CornerDownLeft, Download, Loader2 } from 'lucide-react';
import {
  createContext,
  Fragment,
  isValidElement,
  memo,
  type ReactNode,
  useContext,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from 'react';
import ReactMarkdown, { defaultUrlTransform, type Options } from 'react-markdown';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { cn } from '../../lib/cn';
import { rehypeCaret } from '../../lib/markdown-caret';
import { extractFootnotes, holdIncompleteMath, PENDING_MATH } from '../../lib/markdown-prepare';
import { completeMarkdown, linkDefinitions, splitBlocks } from '../../lib/markdown-stream';
import { download, normalizeMath } from '../../lib/markdown-utils';
import { CodeBlock } from './code-block';
import { CopyButton } from './copy-button';
import { BlockAction, BlockPending, MarkdownBlock } from './markdown-block';
import { MarkdownCell } from './markdown-cell';
import { InLink, MarkdownImage } from './markdown-image';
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

/** 有未闭合的代码围栏时，记录正文结束位置；只有延伸到这里的代码块算未完成 */
const OpenEnd = createContext<number | null>(null);

const extensions: Record<string, string> = {
  typescript: 'ts',
  javascript: 'js',
  python: 'py',
  bash: 'sh',
  markdown: 'md',
  text: 'txt',
};

function Fence({ lang, code, end, caret }: { lang: string; code: string; end: number; caret: boolean }) {
  const openEnd = useContext(OpenEnd);
  const pending = openEnd !== null && end >= openEnd;
  const busy = useContext(BlockPending);
  if (lang === 'mermaid' && !pending) return <Mermaid code={code} />;
  return (
    <MarkdownBlock
      title={lang}
      actions={
        <>
          <Tooltip content="复制代码">
            <CopyButton value={code} label="复制代码" disabled={busy} />
          </Tooltip>
          <BlockAction
            label="下载代码"
            disabled={busy}
            icon={<Download className="size-3.5" />}
            onClick={() => download(`code.${extensions[lang] ?? lang}`, new Blob([code], { type: 'text/plain' }))}
          />
        </>
      }
    >
      <CodeBlock code={code} lang={lang} copyable={false} caret={caret} />
    </MarkdownBlock>
  );
}

const scrollToAnchor = (from: Element, href: string) =>
  from
    .closest('.gl-prose')
    ?.querySelector(`[id="${href.slice(1)}"]`)
    ?.scrollIntoView({ block: 'center' });

const components: Options['components'] = {
  img: ({ node: _, ...p }) =>
    p.src === PENDING_MATH ? (
      <span
        role="status"
        aria-label="公式加载中"
        className="flex h-14 animate-pulse items-center justify-center rounded-lg bg-fill"
      >
        <Loader2 aria-hidden className="size-4 animate-spin text-muted" />
      </span>
    ) : (
      <MarkdownImage {...p} />
    ),
  a: ({ node: _, href = '', ...p }) =>
    href === 'streamdown:incomplete-link' ? (
      // 地址还没收完：先按链接样式显示文字，不可点击
      <span className="text-primary underline decoration-dotted">{p.children}</span>
    ) : href.startsWith('#fnref-') ? (
      <a
        href={href}
        aria-label={`返回正文引用 ${href.slice(7)}`}
        title="返回正文"
        className="gl-backref focus-ring"
        onClick={(e) => {
          e.preventDefault();
          scrollToAnchor(e.currentTarget, href);
        }}
      >
        <CornerDownLeft aria-hidden className="size-3.5" />
      </a>
    ) : href.startsWith('#fn-') ? (
      <sup>
        <a
          id={`fnref-${href.slice(4)}`}
          href={href}
          onClick={(e) => {
            e.preventDefault();
            scrollToAnchor(e.currentTarget, href);
          }}
        >
          {p.children}
        </a>
      </sup>
    ) : href.startsWith('#') ? (
      // 页内锚点（脚注）只滚动，不改地址栏，避免打乱宿主应用的路由
      <a
        {...p}
        href={href}
        onClick={(e) => {
          e.preventDefault();
          scrollToAnchor(e.currentTarget, href);
        }}
      />
    ) : (
      <a {...p} href={href} target="_blank" rel="noreferrer noopener">
        <InLink value>{p.children}</InLink>
      </a>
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
  pre: ({ node, children }) => {
    if (!isValidElement<{ className?: string; children?: ReactNode; 'data-caret'?: boolean }>(children))
      return <pre>{children}</pre>;
    const lang = /language-([\w+-]+)/.exec(children.props.className ?? '')?.[1] ?? 'text';
    const code = textOf(children.props.children).replace(/\n$/, '');
    return (
      <Fence lang={lang} code={code} end={node?.position?.end.offset ?? 0} caret={!!children.props['data-caret']} />
    );
  },
};

const remarkPlugins: Options['remarkPlugins'] = [remarkGfm, remarkMath, remarkCjkFriendly];
/** 默认会清掉未知协议，这里只额外放行流式占位地址 */
const urlTransform = (url: string) => (url.startsWith('streamdown:incomplete-') ? url : defaultUrlTransform(url));

/** 单个块；内容不变时跳过解析 */
const Chunk = memo(function Chunk({ text, katex, caret }: { text: string; katex: Plugins; caret?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      // 光标插件排在公式之后，才能看到公式生成的结构
      rehypePlugins={caret ? [...katex, rehypeCaret] : katex}
      components={components}
      urlTransform={urlTransform}
    >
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
  // 流式更新很密时让渲染可被打断，避免阻塞输入和滚动
  const deferred = useDeferredValue(children);
  const raw = streaming ? holdIncompleteMath(deferred) : children;
  const { body: source, notes } = extractFootnotes(normalizeMath(raw));
  const katex = useKatex(children.includes('$') || children.includes('\\(') || children.includes('\\['));
  // 流式结束后仍按块渲染，避免整体重挂载导致图表重画、收起状态丢失
  const chunked = useRef(streaming);
  if (streaming) chunked.current = true;
  const blocks = chunked.current ? splitBlocks(source) : [source];
  const defs = blocks.length > 1 ? linkDefinitions(source) : '';
  return (
    <div className={cn('gl-prose', streaming && 'gl-streaming', className)} aria-busy={streaming || undefined}>
      {blocks.map((block, i) => {
        const tail = streaming && i === blocks.length - 1 ? completeMarkdown(block) : null;
        const body = tail?.text ?? block;
        const text = defs ? `${defs}\n\n${body}` : body;
        const content = (
          <BlockPending value={!!tail}>
            <OpenEnd value={tail?.openFence ? text.trimEnd().length : null}>
              <Chunk text={text} katex={katex} caret={!!tail} />
            </OpenEnd>
          </BlockPending>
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
      {notes.length > 0 && (
        <section aria-label="脚注" className="footnotes">
          <ol>
            {notes.map((note) => (
              <li key={note.n} id={`fn-${note.n}`} value={note.n}>
                {/* 返回链接拼进脚注末尾，和文字同一行；以代码块结尾时另起一段 */}
                <Chunk
                  text={`${note.text}${/(```|~~~)\s*$/.test(note.text) ? '\n\n' : ' '}[↩](#fnref-${note.n})`}
                  katex={katex}
                />
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
