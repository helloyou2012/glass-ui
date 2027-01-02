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

const LANGS = ['tsx', 'typescript', 'json', 'bash', 'python'] as const;
export type HighlightLang = (typeof LANGS)[number];

/** Markdown 围栏里常见的写法 */
const ALIASES: Record<string, HighlightLang> = {
  ts: 'typescript',
  js: 'tsx',
  javascript: 'tsx',
  jsx: 'tsx',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  py: 'python',
  jsonc: 'json',
};

let highlighter: Promise<HighlighterCore> | null = null;

/** 按需加载 shiki（核心 + JS 正则引擎 + 常用语法），打包时自动拆成独立 chunk */
function loadHighlighter() {
  highlighter ??= Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
    import('shiki/langs/tsx.mjs'),
    import('shiki/langs/typescript.mjs'),
    import('shiki/langs/json.mjs'),
    import('shiki/langs/bash.mjs'),
    import('shiki/langs/python.mjs'),
  ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }, tsx, ts, json, bash, python]) =>
    createHighlighterCore({
      themes: [glassTheme],
      langs: [tsx.default, ts.default, json.default, bash.default, python.default],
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

type GrammarState = ReturnType<HighlighterCore['codeToTokens']>['grammarState'];

export interface Highlighted {
  code: string;
  lang: string;
  tokens: ThemedToken[][];
  /** 已完整接收的行及其语法状态，追加内容时从这里接着算 */
  done: { code: string; lines: number; state: GrammarState };
}

/** 高亮代码；传入上一次结果时只计算新增的行。不支持的语言返回 null */
export async function highlightCode(
  code: string,
  lang = 'tsx',
  prev?: Highlighted | null,
): Promise<Highlighted | null> {
  const grammar = ALIASES[lang.toLowerCase()] ?? lang.toLowerCase();
  if (!LANGS.includes(grammar as HighlightLang)) return null;
  const h = await loadHighlighter();
  const reuse = prev && prev.lang === lang && prev.done.lines > 0 && code.startsWith(prev.done.code) ? prev : null;
  let { code: doneCode, lines, state } = reuse?.done ?? { code: '', lines: 0, state: undefined as GrammarState };
  let tokens = reuse ? reuse.tokens.slice(0, lines) : [];
  const run = (text: string) =>
    h.codeToTokens(text, {
      lang: grammar as HighlightLang,
      theme: THEME_NAME,
      ...(state ? { grammarState: state } : {}),
    });

  const end = code.lastIndexOf('\n') + 1;
  if (end > doneCode.length) {
    const result = run(code.slice(doneCode.length, end - 1));
    tokens = tokens.concat(result.tokens);
    state = result.grammarState;
    doneCode = code.slice(0, end);
    lines = tokens.length;
  }
  // 最后一行可能还会追加，单独计算且不缓存
  tokens = tokens.concat(run(code.slice(end)).tokens);
  return { code, lang, tokens, done: { code: doneCode, lines, state } };
}
