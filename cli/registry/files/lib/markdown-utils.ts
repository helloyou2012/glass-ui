/** 把模型常用的 \( \) 和 \[ \] 定界符换成 $ 与 $$；代码里的内容保持原样 */
export function normalizeMath(source: string) {
  return source
    .split(/(```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)|`[^`\n]*`)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/\\\[([\s\S]+?)\\\]/g, (_, m: string) => `\n$$\n${m.trim()}\n$$\n`)
            .replace(/\\\(([\s\S]+?)\\\)/g, (_, m: string) => `$${m}$`),
    )
    .join('');
}

const cell = (value: string) => {
  // 以 = + - @ 开头的文本会被表格软件当公式执行，前面补一个单引号（纯数字除外）
  const safe = /^[=+\-@\t\r]/.test(value) && Number.isNaN(Number(value.replace(/[,%]/g, ''))) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export const toCsv = (rows: string[][]) => rows.map((r) => r.map(cell).join(',')).join('\r\n');
export const toTsv = (rows: string[][]) =>
  rows.map((r) => r.map((c) => c.replace(/[\t\n\r]+/g, ' ')).join('\t')).join('\n');

export function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
