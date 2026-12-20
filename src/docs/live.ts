import wasmURL from 'esbuild-wasm/esbuild.wasm?url';
import React, { type ComponentType } from 'react';

/** 当前环境是否允许 new Function（有些页面的内容安全策略会禁止） */
export function canEval(): boolean {
  try {
    return new Function('return 1')() === 1;
  } catch {
    return false;
  }
}

type Esbuild = typeof import('esbuild-wasm');

let esbuildReady: Promise<Esbuild> | null = null;

/** 按需加载 esbuild-wasm：浏览器里加载同源 wasm（不启 Worker，避免 blob Worker 被 CSP 拦截），Node 测试环境走原生入口 */
function loadEsbuild(): Promise<Esbuild> {
  esbuildReady ??= import('esbuild-wasm').then(async (esbuild) => {
    try {
      await esbuild.initialize({ wasmURL, worker: false });
    } catch (e) {
      if (!(e instanceof Error) || !e.message.includes('only works in the browser')) throw e;
      await esbuild.initialize({});
    }
    return esbuild;
  });
  esbuildReady.catch(() => {
    esbuildReady = null;
  });
  return esbuildReady;
}

interface EsbuildMessage {
  text: string;
  location?: { line: number; column: number } | null;
}

/** 把 esbuild 的 TransformFailure 整理成简洁的行列号信息 */
function formatError(e: unknown): Error {
  const errors = (e as { errors?: EsbuildMessage[] } | null)?.errors;
  if (errors?.length) {
    const msg = errors
      .map((err) => (err.location ? `${err.location.line}:${err.location.column + 1} ${err.text}` : err.text))
      .join('\n');
    return new Error(msg);
  }
  return e instanceof Error ? e : new Error(String(e));
}

/**
 * 用 esbuild 把一段 TSX 编译成组件。写法二选一：
 *  1. 定义 `function Demo() { … }`
 *  2. 直接写一段 JSX（会自动包成 Demo）
 * import 语句会被忽略，组件、hooks 与图标已通过 scope 注入。
 */
export async function compile(code: string, scope: Record<string, unknown>): Promise<ComponentType> {
  const esbuild = await loadEsbuild();
  const cleaned = code.replace(/^\s*import[\s\S]*?from\s+["'][^"']+["'];?[ \t]*$/gm, '').trim();
  const src = cleaned.startsWith('<') ? `const Demo = () => (${cleaned});` : cleaned;

  let js: string;
  try {
    ({ code: js } = await esbuild.transform(src, {
      loader: 'tsx',
      jsx: 'transform',
      jsxFactory: 'React.createElement',
      jsxFragment: 'React.Fragment',
      target: 'es2022',
      logLevel: 'silent',
      sourcefile: 'demo.tsx',
    }));
  } catch (e) {
    throw formatError(e);
  }

  const names = Object.keys(scope);
  const fn = new Function(...names, 'React', `${js}\n;return typeof Demo !== "undefined" ? Demo : undefined;`);
  const C = fn(...names.map((n) => scope[n]), React);
  if (typeof C !== 'function') throw new Error('请定义 function Demo() { … }，或直接写一段 JSX');
  return C as ComponentType;
}
