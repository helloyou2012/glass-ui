import { EditorSelection, type EditorState, type TransactionSpec } from '@codemirror/state';

/** 用 mark 包裹选区（**、*、~~、`）；已经包裹时取消 */
export function toggleWrap(state: EditorState, mark: string): TransactionSpec {
  const n = mark.length;
  return state.changeByRange(({ from, to }) => {
    const before = state.sliceDoc(Math.max(0, from - n), from);
    const after = state.sliceDoc(to, to + n);
    // 单个 * 紧挨着 ** 时是加粗的一部分，不能当作斜体拆掉
    const partOfBold =
      mark === '*' && state.sliceDoc(Math.max(0, from - 2), from) === '**' && state.sliceDoc(from - 3, from) !== '***';
    if (before === mark && after === mark && !partOfBold) {
      return {
        changes: [
          { from: from - n, to: from },
          { from: to, to: to + n },
        ],
        range: EditorSelection.range(from - n, to - n),
      };
    }
    return {
      changes: [
        { from, insert: mark },
        { from: to, insert: mark },
      ],
      range: EditorSelection.range(from + n, to + n),
    };
  });
}

export type LineKind = 'heading' | 'quote' | 'bullet' | 'ordered' | 'task';

const patterns: Record<LineKind, RegExp> = {
  heading: /^#{1,6} /,
  quote: /^> /,
  bullet: /^[-*+] (?!\[[ xX]\] )/,
  ordered: /^\d+\. /,
  task: /^[-*+] \[[ xX]\] /,
};

/** 给选区覆盖的每一行加前缀；全部已有时移除。列表类型之间直接互换 */
export function toggleLine(state: EditorState, kind: LineKind): TransactionSpec {
  const { from, to } = state.selection.main;
  const first = state.doc.lineAt(from).number;
  const last = state.doc.lineAt(to).number;
  const lines = Array.from({ length: last - first + 1 }, (_, i) => state.doc.line(first + i));
  const remove = lines.every((l) => patterns[kind].test(l.text));
  const isList = kind === 'bullet' || kind === 'ordered' || kind === 'task';
  const changes = state.changes(
    lines.map((l, i) => {
      if (remove) return { from: l.from, to: l.from + (l.text.match(patterns[kind])?.[0].length ?? 0) };
      const old = isList
        ? l.text.match(/^([-*+] \[[ xX]\] |[-*+] |\d+\. )/)?.[0]
        : kind === 'heading'
          ? l.text.match(patterns.heading)?.[0]
          : undefined;
      const prefix = { heading: '## ', quote: '> ', bullet: '- ', ordered: `${i + 1}. `, task: '- [ ] ' }[kind];
      return { from: l.from, to: l.from + (old?.length ?? 0), insert: prefix };
    }),
  );
  return { changes, selection: state.selection.map(changes, 1) };
}

/** 插入链接并选中 url 占位，方便直接粘贴 */
export function insertLink(state: EditorState): TransactionSpec {
  const { from, to } = state.selection.main;
  const text = state.sliceDoc(from, to) || '链接文字';
  const start = from + text.length + 3;
  return { changes: { from, to, insert: `[${text}](url)` }, selection: { anchor: start, head: start + 3 } };
}
