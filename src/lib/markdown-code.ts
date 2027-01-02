/** 围栏必须在行首（可带引用前缀和最多三个空格），代码里出现的 ``` 不算 */
const FENCE = /^(?: {0,3}>)* {0,3}(`{3,}|~{3,})(.*)$/;

/**
 * 按代码切分：偶数下标是正文，奇数下标是代码（围栏代码块或行内代码），拼起来等于原文。
 */
export function splitCode(source: string): string[] {
  const parts: string[] = [];
  let text = '';
  let code = '';
  let fence = '';
  const pushCode = (value: string) => {
    parts.push(text, value);
    text = '';
  };
  for (const line of source.split(/(?<=\n)/)) {
    const match = FENCE.exec(line.replace(/\r?\n$/, ''));
    if (fence) {
      code += line;
      // 闭合围栏：同一种字符、长度不短于开头、后面没有内容
      if (match?.[1].startsWith(fence) && !match[2].trim()) {
        pushCode(code);
        code = '';
        fence = '';
      }
    } else if (match && !(match[1][0] === '`' && match[2].includes('`'))) {
      fence = match[1];
      code = line;
    } else {
      line.split(/(`+[^`\n]*`+)/).forEach((piece, i) => {
        if (i % 2) pushCode(piece);
        else text += piece;
      });
    }
  }
  if (fence) pushCode(code);
  parts.push(text);
  return parts;
}
