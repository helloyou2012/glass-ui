const CODE = /(```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)|`[^`\n]*`)/;

/** 用等长空格盖住代码，便于按下标查找语法标记 */
const maskCode = (source: string) =>
  source
    .split(CODE)
    .map((part, i) => (i % 2 ? ' '.repeat(part.length) : part))
    .join('');

/** 块公式生成中的占位地址，渲染成加载骨架 */
export const PENDING_MATH = 'streamdown:incomplete-math';

/**
 * 流式输出时，没写完的公式会在“解析失败的原文”和“公式”之间来回跳。
 * 闭合前整段先收起：行内公式直接隐藏，块公式显示加载占位。
 */
export function holdIncompleteMath(source: string) {
  const text = maskCode(source);
  const block: number[] = [];
  const inline: number[] = [];
  if ((text.split('$$').length - 1) % 2) block.push(text.lastIndexOf('$$'));
  if (text.lastIndexOf('\\[') > text.lastIndexOf('\\]')) block.push(text.lastIndexOf('\\['));
  if (text.lastIndexOf('\\(') > text.lastIndexOf('\\)')) inline.push(text.lastIndexOf('\\('));
  // 末行落单的 $：后面像公式才收起，避免误伤金额
  const start = text.lastIndexOf('\n') + 1;
  const line = text.slice(start).replaceAll('$$', '  ');
  if ((line.split('$').length - 1) % 2) {
    const at = line.lastIndexOf('$');
    if (/[\\^_{=]/.test(line.slice(at))) inline.push(start + at);
  }
  const cut = Math.min(...block, ...inline);
  if (cut === Number.POSITIVE_INFINITY) return source;
  const head = source.slice(0, cut);
  return block.includes(cut) ? `${head}\n\n![](${PENDING_MATH})` : head;
}

/**
 * 脚注自己编号、单独渲染。否则定义到达时整篇要合成一棵语法树，
 * 已经渲染好的图片、图表都会重新挂载。
 */
export function extractFootnotes(source: string) {
  const defs = new Map<string, string>();
  const ids: string[] = [];
  const body = source
    .split(CODE)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/^ {0,3}\[\^([^\]\s]+)\]:[ \t]*(.*(?:\n(?: {2,}|\t).*)*)\n?/gm, (_, id: string, def: string) => {
              defs.set(id, def.replace(/\n\s+/g, '\n'));
              return '';
            })
            .replace(/\[\^([^\]\s]+)\]/g, (_, id: string) => {
              if (!ids.includes(id)) ids.push(id);
              const n = ids.indexOf(id) + 1;
              return `[${n}](#fn-${n})`;
            }),
    )
    .join('');
  const notes = ids.flatMap((id, i) => {
    const text = defs.get(id);
    return text === undefined ? [] : [{ n: i + 1, text }];
  });
  return { body, notes };
}
