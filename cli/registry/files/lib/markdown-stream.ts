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
 * 脚注与引用式链接跨块生效，出现时不切分。
 */
export function splitBlocks(source: string): string[] {
  if (/\[\^[^\]\s]+\]|^ {0,3}\[[^\]]+\]:/m.test(source)) return [source];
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
