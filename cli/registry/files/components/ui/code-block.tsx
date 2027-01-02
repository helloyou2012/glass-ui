import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { type Highlighted, highlightCode, tokenStyle } from '../../lib/highlight';
import { CopyButton } from './copy-button';

export interface CodeBlockProps {
  code: string;
  /** tsx / json / bash / python；其他值按纯文本显示 */
  lang?: string;
  /** 右上角显示复制按钮，默认 true */
  copyable?: boolean;
  /** 末尾显示流式光标 */
  caret?: boolean;
  className?: string;
}

/** 带语法高亮的代码块（shiki），右上角可一键复制；高亮器就绪前先显示纯文本 */
export function CodeBlock({ code, lang = 'text', copyable = true, caret = false, className }: CodeBlockProps) {
  const [result, setResult] = useState<Highlighted | null>(null);
  const last = useRef<Highlighted | null>(null);

  useEffect(() => {
    let alive = true;
    highlightCode(code, lang, last.current)
      .then((next) => {
        if (!alive) return;
        last.current = next;
        setResult(next);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [code, lang]);

  // 流式追加时先沿用已着色的部分，新增内容按纯文本接在后面
  const reuse = result && result.lang === lang && code.startsWith(result.code) ? result : null;
  const tokens = reuse?.tokens;
  const rest = reuse ? code.slice(reuse.code.length) : '';

  return (
    <div className={cn('relative', className)}>
      <pre
        className={cn(
          'overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed',
          copyable && 'pr-8',
        )}
      >
        <code>
          {tokens
            ? tokens.map((line, i) => (
                <span key={i} className="line">
                  {line.map((t, j) => {
                    const style = tokenStyle(t);
                    return style ? (
                      <span key={j} style={style}>
                        {t.content}
                      </span>
                    ) : (
                      t.content
                    );
                  })}
                  {i < tokens.length - 1 ? '\n' : null}
                </span>
              ))
            : code}
          {rest}
          {caret && <span className="gl-caret" />}
        </code>
      </pre>
      {copyable && (
        <CopyButton
          value={code}
          label="复制代码"
          className="absolute right-0.5 top-0.5 size-6 opacity-60 hover:opacity-100"
        />
      )}
    </div>
  );
}
