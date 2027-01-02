const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const LIST_ITEM = /^ {0,3}([-*+]|\d+[.)])\s/;

/**
 * 按顶层块切分，已完结的块可以缓存渲染结果。
 * 脚注与引用式链接跨块生效，出现时不切分。
 */
export function splitBlocks(source: string): string[] {
  if (/^ {0,3}\[[^\]]+\]:/m.test(source)) return [source];
  const blocks: string[] = [];
  let buffer: string[] = [];
  let fence = '';
  let math = false;
  let blank = false;
  for (const line of source.split('\n')) {
    // 空行之后的新内容开启新块；列表项和缩进行属于上一块
    if (
      blank &&
      line.trim() &&
      !fence &&
      !math &&
      !/^\s/.test(line) &&
      !(LIST_ITEM.test(line) && buffer.some((l) => LIST_ITEM.test(l)))
    ) {
      blocks.push(buffer.join('\n'));
      buffer = [];
    }
    const mark = FENCE.exec(line)?.[1];
    if (fence) {
      if (mark?.startsWith(fence) && line.trim() === mark) fence = '';
    } else if (mark) fence = mark;
    else if (line.trim() === '$$') math = !math;
    blank = !line.trim();
    buffer.push(line);
  }
  if (buffer.length) blocks.push(buffer.join('\n'));
  return blocks;
}

/** 补全末尾块里尚未闭合的语法，避免版面在两帧之间跳变 */
export function completeMarkdown(block: string): { text: string; openFence: boolean } {
  let fence = '';
  let math = false;
  for (const line of block.split('\n')) {
    const mark = FENCE.exec(line)?.[1];
    if (fence) {
      if (mark?.startsWith(fence) && line.trim() === mark) fence = '';
    } else if (mark) fence = mark;
    else if (line.trim() === '$$') math = !math;
  }
  if (fence) return { text: `${block}\n${fence}`, openFence: true };
  if (math) return { text: `${block}\n$$`, openFence: false };

  let text = block
    // 刚打出的标记还没有内容，先不显示
    .replace(/(\*\*|~~|`)$/, (m, mark: string) => (block.split(mark).length % 2 === 0 ? '' : m))
    // 链接地址未收完时只显示文字，图片整个隐藏
    .replace(/!\[[^\]]*(\](\([^)]*)?)?$/, '')
    .replace(/\[([^\]]*)\]\([^)]*$/, '$1');
  const count = (token: string) => text.replace(/`[^`\n]*`/g, '').split(token).length - 1;
  if (text.split('`').length % 2 === 0) text += '`';
  for (const token of ['**', '~~']) if (count(token) % 2) text += token;
  return { text, openFence: false };
}
