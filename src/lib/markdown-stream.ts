import { Lexer } from 'marked';
import remend from 'remend';

/** 末尾代码围栏是否还没闭合 */
export function hasOpenFence(block: string) {
  let fence = '';
  for (const line of block.split('\n')) {
    const mark = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (!fence) fence = mark ?? '';
    else if (mark?.startsWith(fence) && line.trim() === mark) fence = '';
  }
  return !!fence;
}

const dollars = (text: string) => text.split('$$').length - 1;

/**
 * 用 marked 词法分析切出顶层块，已完结的块可以缓存渲染结果。
 * 脚注定义需要和引用在同一棵语法树里，出现时不切分；引用式链接的定义补到每个块前面。
 */
export function splitBlocks(source: string): string[] {
  if (/^ {0,3}\[\^[^\]\s]+\]:/m.test(source)) return [source];
  const blocks: string[] = [];
  for (const token of Lexer.lex(source, { gfm: true })) {
    const last = blocks.length - 1;
    const prev = blocks[last];
    // 空白归到上一块；被空行拆开的 $$ 公式并回一起（代码块里的 $$ 不计）
    const openMath = !!prev && !/^ {0,3}(`{3}|~{3})/.test(prev) && dollars(prev) % 2 === 1;
    if (prev !== undefined && (token.type === 'space' || openMath)) blocks[last] = prev + token.raw;
    else blocks.push(token.raw);
  }
  return blocks;
}

/** 补全末尾块里尚未闭合的语法；未闭合的代码块保持原样，解析器本身能处理 */
export function completeMarkdown(block: string): { text: string; openFence: boolean } {
  const openFence = hasOpenFence(block);
  return { text: openFence ? block : remend(block), openFence };
}

/** 引用式链接的定义本身不产生内容，可以安全地放在任何块前面 */
export const linkDefinitions = (source: string) =>
  (source.match(/^ {0,3}\[(?!\^)[^\]]+\]:[ \t]*\S+.*$/gm) ?? []).join('\n');
