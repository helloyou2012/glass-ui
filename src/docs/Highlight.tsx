import { type CSSProperties, useEffect, useState } from 'react';
import type { HighlighterCore, ThemedToken, ThemeRegistration } from 'shiki/core';
import { cn } from '../lib/cn';

const THEME_NAME = 'glass-ui';

/** 颜色全部走 CSS 变量（与 CodeMirror 编辑器共用），随浅色 / 深色 / 雾蓝 / 石墨主题自动切换 */
const glassTheme: ThemeRegistration = {
  name: THEME_NAME,
  type: 'light',
  colors: {
    'editor.background': 'var(--code-background)',
    'editor.foreground': 'var(--code-foreground)',
  },
  tokenColors: [
    {
      scope: ['comment', 'comment.line', 'comment.block'],
      settings: { foreground: 'var(--code-comment)', fontStyle: 'italic' },
    },
    {
      scope: [
        'keyword',
        'keyword.control',
        'keyword.operator',
        'storage',
        'storage.type',
        'storage.modifier',
        'storage.control',
      ],
      settings: { foreground: 'var(--code-keyword)' },
    },
    {
      scope: ['string', 'string.quoted', 'string.template', 'string.regexp'],
      settings: { foreground: 'var(--code-string)' },
    },
    {
      scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'support.constant'],
      settings: { foreground: 'var(--code-number)' },
    },
    {
      scope: ['entity.name.tag', 'support.class.component'],
      settings: { foreground: 'var(--code-tag)' },
    },
    {
      scope: ['entity.other.attribute-name', 'meta.object-literal.key', 'support.type.property-name'],
      settings: { foreground: 'var(--code-attr)' },
    },
    {
      scope: [
        'entity.name.function',
        'support.function',
        'meta.function-call',
        'variable.function',
        'entity.name.type',
        'support.type',
        'support.class',
      ],
      settings: { foreground: 'var(--code-function)' },
    },
  ],
};

let highlighter: Promise<HighlighterCore> | null = null;

/** 按需加载 shiki（核心 + JS 正则引擎 + TSX 语法），打包时自动拆成独立 chunk */
function loadHighlighter() {
  highlighter ??= Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
    import('shiki/langs/tsx.mjs'),
  ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }, tsx]) =>
    createHighlighterCore({
      themes: [glassTheme],
      langs: [tsx.default],
      engine: createJavaScriptRegexEngine(),
    }),
  );
  return highlighter;
}

/** shiki 的 FontStyle 位标记：1 斜体 / 2 粗体 / 4 下划线 / 8 删除线 */
function tokenStyle(t: ThemedToken): CSSProperties | undefined {
  const style: CSSProperties = {};
  if (t.color) style.color = t.color;
  if (t.bgColor) style.backgroundColor = t.bgColor;
  const f = t.fontStyle ?? 0;
  if (f & 1) style.fontStyle = 'italic';
  if (f & 2) style.fontWeight = 'bold';
  if (f & 4) style.textDecoration = 'underline';
  if (f & 8) style.textDecoration = 'line-through';
  return Object.keys(style).length ? style : undefined;
}

/** 基于 shiki 的代码高亮；高亮器就绪前先显示纯文本，不阻塞首屏 */
export function Highlight({ code, lang = 'tsx', className }: { code: string; lang?: string; className?: string }) {
  const [result, setResult] = useState<{ code: string; tokens: ThemedToken[][] } | null>(null);

  useEffect(() => {
    let alive = true;
    loadHighlighter()
      .then((h) => {
        if (!alive) return;
        const { tokens } = h.codeToTokens(code, { lang, theme: THEME_NAME });
        setResult({ code, tokens });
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
