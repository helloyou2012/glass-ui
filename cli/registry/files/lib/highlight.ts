import type { CSSProperties } from 'react';
import type { HighlighterCore, ThemedToken, ThemeRegistration } from 'shiki/core';

const THEME_NAME = 'glass-ui';

/** 颜色全部走 CSS 变量（与 CodeMirror 编辑器共用），随浅色 / 深色及七套配色主题自动切换 */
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

const LANGS = ['tsx', 'json', 'bash', 'python'] as const;
export type HighlightLang = (typeof LANGS)[number];

let highlighter: Promise<HighlighterCore> | null = null;

/** 按需加载 shiki（核心 + JS 正则引擎 + 常用语法），打包时自动拆成独立 chunk */
function loadHighlighter() {
  highlighter ??= Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
    import('shiki/langs/tsx.mjs'),
    import('shiki/langs/json.mjs'),
    import('shiki/langs/bash.mjs'),
    import('shiki/langs/python.mjs'),
  ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }, tsx, json, bash, python]) =>
    createHighlighterCore({
      themes: [glassTheme],
      langs: [tsx.default, json.default, bash.default, python.default],
      engine: createJavaScriptRegexEngine(),
    }),
  );
  highlighter.catch(() => {
    highlighter = null;
  });
  return highlighter;
}

/** shiki 的 FontStyle 位标记：1 斜体 / 2 粗体 / 4 下划线 / 8 删除线 */
export function tokenStyle(t: ThemedToken): CSSProperties | undefined {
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

/** 高亮代码并返回逐行 token；不支持的语言返回 null（由调用方显示纯文本） */
export async function highlightCode(code: string, lang = 'tsx'): Promise<ThemedToken[][] | null> {
  if (!LANGS.includes(lang as HighlightLang)) return null;
  const h = await loadHighlighter();
  const { tokens } = h.codeToTokens(code, { lang, theme: THEME_NAME });
  return tokens;
}
