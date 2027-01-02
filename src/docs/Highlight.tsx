import { useEffect, useState } from 'react';
import type { ThemedToken } from 'shiki/core';
import { cn } from '../lib/cn';
import { highlightCode, tokenStyle } from '../lib/highlight';

/** 基于 shiki 的代码高亮；高亮器就绪前先显示纯文本，不阻塞首屏 */
export function Highlight({ code, lang = 'tsx', className }: { code: string; lang?: string; className?: string }) {
  const [result, setResult] = useState<{ code: string; tokens: ThemedToken[][] } | null>(null);

  useEffect(() => {
    let alive = true;
    highlightCode(code, lang)
      .then((result) => {
        if (alive && result) setResult({ code, tokens: result.tokens });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [code, lang]);

  const tokens = result?.code === code ? result.tokens : null;

  return (
    <pre className={cn('overflow-x-auto p-4 font-mono text-xs leading-relaxed', className)}>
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
      </code>
    </pre>
  );
}
