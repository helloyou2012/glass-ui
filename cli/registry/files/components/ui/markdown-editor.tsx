import { defaultKeymap, history, historyKeymap, indentWithTab, redo, undo } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { Compartment, EditorState, type TransactionSpec } from '@codemirror/state';
import { placeholder as cmPlaceholder, EditorView, keymap } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import {
  Bold,
  Code,
  Heading2,
  Italic,
  Link,
  List,
  ListChecks,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { insertLink, toggleLine, toggleWrap } from '../../lib/markdown-commands';
import { Markdown } from './markdown';
import { Segmented } from './segmented';
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarSpacer } from './toolbar';

export type MarkdownEditorMode = 'edit' | 'split' | 'preview';

export interface MarkdownEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** 传了就启用 ⌘/Ctrl+S */
  onSave?: (value: string) => void;
  defaultMode?: MarkdownEditorMode;
  readOnly?: boolean;
  placeholder?: string;
  /** 编辑区高度 */
  height?: number | string;
  className?: string;
  'aria-label'?: string;
}

const highlight = HighlightStyle.define([
  { tag: t.heading, fontWeight: '600', color: 'var(--fg)' },
  { tag: t.strong, fontWeight: '700' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: [t.link, t.url], color: 'var(--primary)' },
  { tag: t.monospace, color: 'var(--code-string)' },
  { tag: [t.quote, t.processingInstruction, t.contentSeparator], color: 'var(--muted)' },
]);

const theme = EditorView.theme({
  '&': { height: '100%', fontSize: '13px', color: 'var(--fg)', backgroundColor: 'transparent' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.7' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--primary)' },
  '.cm-line': { padding: '0 16px' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--primary)' },
  '.cm-placeholder': { color: 'var(--muted)' },
});

const run = (view: EditorView, spec: (s: EditorState) => TransactionSpec) => {
  if (view.state.readOnly) return false;
  view.dispatch(view.state.update(spec(view.state), { scrollIntoView: true, userEvent: 'input' }));
  return true;
};

const actions = [
  { label: '标题', icon: Heading2, spec: (s: EditorState) => toggleLine(s, 'heading') },
  { label: '粗体', icon: Bold, key: 'Mod-b', hint: '⌘/Ctrl+B', spec: (s: EditorState) => toggleWrap(s, '**') },
  { label: '斜体', icon: Italic, key: 'Mod-i', hint: '⌘/Ctrl+I', spec: (s: EditorState) => toggleWrap(s, '*') },
  { label: '删除线', icon: Strikethrough, spec: (s: EditorState) => toggleWrap(s, '~~') },
  { label: '行内代码', icon: Code, key: 'Mod-e', hint: '⌘/Ctrl+E', spec: (s: EditorState) => toggleWrap(s, '`') },
  { label: '链接', icon: Link, key: 'Mod-k', hint: '⌘/Ctrl+K', spec: insertLink },
  { label: '引用', icon: Quote, spec: (s: EditorState) => toggleLine(s, 'quote') },
  { label: '无序列表', icon: List, spec: (s: EditorState) => toggleLine(s, 'bullet') },
  { label: '有序列表', icon: ListOrdered, spec: (s: EditorState) => toggleLine(s, 'ordered') },
  { label: '任务列表', icon: ListChecks, spec: (s: EditorState) => toggleLine(s, 'task') },
];

/** Markdown 编辑器：CodeMirror 6 + 工具栏 + 实时预览 */
export function MarkdownEditor({
  value,
  defaultValue = '',
  onChange,
  onSave,
  defaultMode = 'edit',
  readOnly = false,
  placeholder = '输入 Markdown…',
  height = 320,
  className,
  'aria-label': ariaLabel = 'Markdown 编辑器',
}: MarkdownEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const [inner, setInner] = useState(value ?? defaultValue);
  const [mode, setMode] = useState<MarkdownEditorMode>(defaultMode);
  const text = value ?? inner;
  const latest = useRef({ text, onChange, onSave });
  latest.current = { text, onChange, onSave };
  const [readOnlyConf] = useState(() => new Compartment());

  // biome-ignore lint/correctness/useExhaustiveDependencies: 编辑器只创建一次，后续变化由下面的 effect 同步
  useEffect(() => {
    if (!host.current) return;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: latest.current.text,
        extensions: [
          history(),
          keymap.of([
            ...actions.flatMap((a) => (a.key ? [{ key: a.key, run: (v: EditorView) => run(v, a.spec) }] : [])),
            {
              key: 'Mod-s',
              run: (v) => {
                latest.current.onSave?.(v.state.doc.toString());
                return !!latest.current.onSave;
              },
            },
            ...historyKeymap,
            ...defaultKeymap,
            indentWithTab,
          ]),
          markdown(),
          syntaxHighlighting(highlight),
          theme,
          EditorView.lineWrapping,
          cmPlaceholder(placeholder),
          readOnlyConf.of([]),
          EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
          EditorView.updateListener.of((u) => {
            if (!u.docChanged) return;
            const next = u.state.doc.toString();
            // 由外部 value 同步引起的改动不回调，避免循环
            if (next === latest.current.text) return;
            setInner(next);
            latest.current.onChange?.(next);
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      view.current = null;
      editor.destroy();
    };
  }, []);

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== text) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: text } });
    }
  }, [text]);

  useEffect(() => {
    view.current?.dispatch({
      effects: readOnlyConf.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
    });
  }, [readOnly, readOnlyConf]);

  const disabled = readOnly || mode === 'preview';
  const act = (fn: (v: EditorView) => void) => () => {
    if (!view.current) return;
    fn(view.current);
    view.current.focus();
  };

  return (
    <div className={cn('glass overflow-hidden rounded-xl', className)}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-1.5">
        <Toolbar aria-label="Markdown 格式" className="flex-wrap border-0 bg-transparent p-0 shadow-none">
          {actions.map((a) => (
            <ToolbarButton
              key={a.label}
              aria-label={a.label}
              shortcut={a.hint}
              disabled={disabled}
              onClick={act((v) => run(v, a.spec))}
            >
              <a.icon />
            </ToolbarButton>
          ))}
          <ToolbarSeparator />
          <ToolbarButton aria-label="撤销" disabled={disabled} onClick={act((v) => undo(v))}>
            <Undo2 />
          </ToolbarButton>
          <ToolbarButton aria-label="重做" disabled={disabled} onClick={act((v) => redo(v))}>
            <Redo2 />
          </ToolbarButton>
          <ToolbarSpacer />
        </Toolbar>
        <div className="ml-auto">
          <Segmented
            size="sm"
            aria-label="视图模式"
            value={mode}
            onValueChange={(m) => setMode(m as MarkdownEditorMode)}
            options={[
              { value: 'edit', label: '编辑' },
              { value: 'split', label: '分屏' },
              { value: 'preview', label: '预览' },
            ]}
          />
        </div>
      </div>
      <div className={cn('grid', mode === 'split' && 'sm:grid-cols-2')} style={{ height }}>
        {/* 预览模式下只隐藏不卸载，保留撤销历史与光标 */}
        <div ref={host} className={cn('min-h-0 overflow-hidden', mode === 'preview' && 'hidden')} />
        {mode !== 'edit' && (
          <section
            aria-label="预览"
            className={cn('min-h-0 overflow-auto p-4', mode === 'split' && 'border-line max-sm:border-t sm:border-l')}
          >
            {text.trim() ? <Markdown>{text}</Markdown> : <p className="text-sm text-muted">暂无内容</p>}
          </section>
        )}
      </div>
      <div className="border-t border-line px-3 py-1 text-right text-xs text-muted">{text.length} 字符</div>
    </div>
  );
}
