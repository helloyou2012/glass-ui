import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../../lib/cn';

/** Markdown 渲染（GFM）。不解析原始 HTML，可直接用于用户输入与模型输出 */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn('gl-prose', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node: _, ...p }) => <a {...p} target="_blank" rel="noreferrer noopener" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
