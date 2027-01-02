interface Node {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
}

const VOID = new Set(['img', 'br', 'hr', 'input']);
const caret = (): Node => ({ type: 'element', tagName: 'span', properties: { className: ['gl-caret'] }, children: [] });
const hasClass = (node: Node, name: string) => ([node.properties?.className].flat() as unknown[]).includes(name);

const visible = (node: Node): boolean =>
  node.type === 'text'
    ? !!node.value?.trim()
    : node.type === 'element' && (VOID.has(node.tagName ?? '') || !!node.children?.some(visible));

function place(node: Node) {
  const last = [...(node.children ?? [])].reverse().find(visible);
  // 公式内部结构不能插节点：块公式放进外层容器（同一行），行内公式放在后面
  if (!last || last.type === 'text' || VOID.has(last.tagName ?? '') || hasClass(last, 'katex')) {
    node.children?.push(caret());
  } else if (hasClass(last, 'katex-display')) {
    last.children?.push(caret());
  } else if (last.tagName === 'pre') {
    // 代码块由组件接管渲染，打个标记交给它画光标
    const code = last.children?.find((c) => c.tagName === 'code');
    if (code) code.properties = { ...code.properties, dataCaret: true };
  } else {
    place(last);
  }
}

/** rehype 插件：把流式光标插到最深处的末尾内容后面，而不是整个块后面 */
export const rehypeCaret = () => (tree: Node) => place(tree);
