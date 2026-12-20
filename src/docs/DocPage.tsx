import { Check, ChevronDown, Code, Copy } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { cn } from '../lib/cn';
import { Highlight } from './Highlight';

export interface PropRow {
  name: string;
  type: string;
  def?: string;
  desc: string;
}

function CopyButton({ text, label = '复制代码', className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className={cn('focus-ring rounded-md p-1.5 text-muted hover:bg-glass hover:text-fg', className)}
      aria-label={label}
    >
      {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
    </button>
  );
}

const preCls = 'overflow-x-auto p-4 pr-12 font-mono text-xs leading-relaxed';

export function DocPage({
  title,
  description,
  demo,
  demoCode,
  code,
  props,
}: {
  title: string;
  description: string;
  demo: ReactNode;
  /** 示例自身的源码，在预览下方展开 / 收起查看 */
  demoCode: string;
  /** 独立于示例的用法片段 */
  code: string;
  props?: PropRow[];
}) {
  const [open, setOpen] = useState(false);
  const sourceId = useId();
  return (
    <article className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted">{description}</p>

      <h2 className="mb-3 mt-8 text-sm font-semibold">示例</h2>
      <div className="glass rounded-xl">
        <div className="flex min-h-32 flex-wrap items-center gap-4 p-6">{demo}</div>

        <div className="border-t border-line">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={sourceId}
            onClick={() => setOpen((v) => !v)}
            className={cn(
              'focus-ring flex w-full items-center justify-between gap-2 px-4 py-2.5 text-xs font-medium text-muted transition-colors hover:text-fg',
              !open && 'rounded-b-xl',
            )}
          >
            <span className="flex items-center gap-1.5">
              <Code className="size-3.5" />
              {open ? '收起源码' : '查看源码'}
            </span>
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
          </button>
          {open && (
            <div id={sourceId} className="relative border-t border-line">
              <CopyButton text={demoCode} label="复制示例代码" className="absolute right-2 top-2" />
              <Highlight code={demoCode} className={preCls} />
            </div>
          )}
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold">用法</h2>
      <div className="glass relative rounded-xl">
        <CopyButton text={code} className="absolute right-2 top-2" />
        <Highlight code={code} className={preCls} />
      </div>

      {props && (
        <>
          <h2 className="mb-3 mt-8 text-sm font-semibold">属性</h2>
          <div className="glass overflow-x-auto rounded-xl">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  {['名称', '类型', '默认值', '说明'].map((h) => (
                    <th key={h} className="whitespace-nowrap px-3 py-2 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {props.map((p) => (
                  <tr key={p.name} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 font-mono text-primary">{p.name}</td>
                    <td className="px-3 py-2 font-mono text-muted">{p.type}</td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-muted">{p.def ?? '—'}</td>
                    <td className="px-3 py-2">{p.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </article>
  );
}
