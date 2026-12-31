import Mention from '@tiptap/extension-mention';
import { Placeholder } from '@tiptap/extensions';
import { Markdown as TiptapMarkdown } from '@tiptap/markdown';
import { type Editor, EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  ArrowUp,
  Bold,
  Code,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Italic,
  List,
  ListOrdered,
  Paperclip,
  Square,
  SquareCode,
  Type,
  X,
} from 'lucide-react';
import { type ReactNode, type Ref, useImperativeHandle, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarSpacer } from './toolbar';

export interface MentionItem {
  id: string;
  label: string;
  description?: string;
}

export interface ChatMessage {
  markdown: string;
  text: string;
  mentions: MentionItem[];
  files: File[];
}

export interface ChatComposerHandle {
  focus: () => void;
  clear: () => void;
  setContent: (markdown: string) => void;
  /** 在光标处插入纯文本，如表情 */
  insertText: (text: string) => void;
}

export interface ChatComposerProps {
  ref?: Ref<ChatComposerHandle>;
  /** 返回 Promise 时等它完成再清空；reject 则保留内容 */
  // biome-ignore lint/suspicious/noConfusingVoidType: 允许同步与异步两种回调
  onSubmit: (message: ChatMessage) => void | Promise<unknown>;
  onChange?: (markdown: string) => void;
  onError?: (error: unknown) => void;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  /** 生成中：发送按钮变为停止按钮 */
  loading?: boolean;
  onStop?: () => void;
  /** 输入 @ 时的候选项，只在挂载时决定是否启用 */
  mentions?: MentionItem[];
  attachments?: boolean;
  accept?: string;
  maxFiles?: number;
  /** 底部工具栏左侧的自定义内容，如模型选择 */
  actions?: ReactNode;
  className?: string;
}

interface Suggest {
  items: MentionItem[];
  index: number;
  pick: (item: MentionItem) => void;
}

const imageExts = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'heic', 'avif'];
const sheetExts = ['csv', 'xls', 'xlsx', 'numbers'];
const codeExts = [
  'js',
  'jsx',
  'ts',
  'tsx',
  'json',
  'html',
  'css',
  'scss',
  'md',
  'py',
  'go',
  'rs',
  'java',
  'sh',
  'yml',
  'yaml',
  'xml',
  'sql',
];
const audioExts = ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac'];
const videoExts = ['mp4', 'mov', 'webm', 'mkv', 'avi'];
const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz'];
const docExts = ['doc', 'docx', 'txt', 'rtf', 'odt'];

/** 按扩展名 / MIME 类型选择附件图标与配色 */
function fileIconMeta(name: string, mime = '') {
  const ext = name.toLowerCase().split('.').pop() ?? '';
  if (mime.startsWith('image/') || imageExts.includes(ext)) return { Icon: FileImage, cls: 'text-primary' };
  if (mime === 'application/pdf' || ext === 'pdf') return { Icon: FileText, cls: 'text-danger' };
  if (sheetExts.includes(ext) || mime.includes('spreadsheet') || mime.includes('excel')) {
    return { Icon: FileSpreadsheet, cls: 'text-success' };
  }
  if (codeExts.includes(ext) || mime.includes('json') || mime.includes('javascript') || mime.includes('xml')) {
    return { Icon: FileCode, cls: 'text-primary' };
  }
  if (mime.startsWith('audio/') || audioExts.includes(ext)) return { Icon: FileAudio, cls: 'text-warning' };
  if (mime.startsWith('video/') || videoExts.includes(ext)) return { Icon: FileVideo, cls: 'text-warning' };
  if (archiveExts.includes(ext) || mime.includes('zip')) return { Icon: FileArchive, cls: 'text-warning' };
  if (mime.startsWith('text/') || docExts.includes(ext)) return { Icon: FileText, cls: 'text-primary' };
  return { Icon: FileText, cls: 'text-muted' };
}

/** AI 对话输入框：Tiptap 富文本 + @提及 + 附件。Enter 发送，Shift+Enter 换行 */
export function ChatComposer({
  ref,
  onSubmit,
  onChange,
  onError,
  defaultValue = '',
  placeholder = '给 AI 发消息…',
  disabled = false,
  loading = false,
  onStop,
  mentions,
  attachments = true,
  accept,
  maxFiles = 5,
  actions,
  className,
}: ChatComposerProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [format, setFormat] = useState(false);
  const [suggest, setSuggestState] = useState<Suggest | null>(null);
  const suggestRef = useRef<Suggest | null>(null);
  const setSuggest = (s: Suggest | null) => {
    suggestRef.current = s;
    setSuggestState(s);
  };
  const input = useRef<HTMLInputElement>(null);
  const lock = useRef(false);

  const addFiles = (list: Iterable<File>) => {
    const next = [...list];
    if (!attachments || disabled || !next.length) return false;
    setFiles((f) => [...f, ...next].slice(0, maxFiles));
    return true;
  };

  // Tiptap 只在挂载时读取配置，回调通过 ref 拿最新值
  const latest = useRef({ onSubmit, onChange, onError, mentions, files, disabled, loading, addFiles });
  latest.current = { onSubmit, onChange, onError, mentions, files, disabled, loading, addFiles };

  const submit = async (ed: Editor) => {
    const { disabled, loading, files } = latest.current;
    const text = ed.getText().trim();
    if (lock.current || disabled || loading || (!text && !files.length)) return;
    const found: MentionItem[] = [];
    ed.state.doc.descendants((n) => {
      if (n.type.name === 'mention') found.push({ id: n.attrs.id, label: n.attrs.label ?? n.attrs.id });
    });
    lock.current = true;
    setSending(true);
    ed.setEditable(false, false);
    try {
      await latest.current.onSubmit({ markdown: ed.getMarkdown().trim(), text, mentions: found, files });
      ed.commands.clearContent(true);
      setFiles([]);
    } catch (e) {
      latest.current.onError?.(e);
    } finally {
      lock.current = false;
      setSending(false);
      if (!ed.isDestroyed) {
        ed.setEditable(!latest.current.disabled, false);
        // 发送后保持输入框焦点，方便继续输入
        if (!latest.current.disabled) ed.commands.focus();
      }
    }
  };

  const editorRef = useRef<Editor | null>(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ underline: false, link: { openOnClick: false } }),
      TiptapMarkdown,
      Placeholder.configure({ placeholder }),
      ...(mentions
        ? [
            Mention.extend({
              renderMarkdown: (node: { attrs?: Record<string, string> }) => `@${node.attrs?.label ?? node.attrs?.id}`,
            }).configure({
              HTMLAttributes: { class: 'gl-mention' },
              suggestion: {
                items: ({ query }) =>
                  (latest.current.mentions ?? [])
                    .filter((m) => m.label.toLowerCase().includes(query.toLowerCase()))
                    .slice(0, 6),
                render: () => {
                  const show = (p: { items: MentionItem[]; command: (a: MentionItem) => void }) =>
                    setSuggest({
                      items: p.items,
                      index: 0,
                      pick: (m) => p.command({ id: m.id, label: m.label }),
                    });
                  return {
                    onStart: show,
                    onUpdate: show,
                    onExit: () => setSuggest(null),
                    onKeyDown: ({ event }) => {
                      const s = suggestRef.current;
                      if (!s?.items.length) return false;
                      const n = s.items.length;
                      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        const step = event.key === 'ArrowDown' ? 1 : -1;
                        setSuggest({ ...s, index: (s.index + step + n) % n });
                        return true;
                      }
                      if (event.key === 'Enter' || event.key === 'Tab') {
                        s.pick(s.items[s.index]);
                        return true;
                      }
                      if (event.key === 'Escape') {
                        setSuggest(null);
                        return true;
                      }
                      return false;
                    },
                  };
                },
              },
            }),
          ]
        : []),
    ],
    content: defaultValue,
    contentType: 'markdown',
    editable: !disabled,
    editorProps: {
      attributes: { 'aria-label': '消息内容', role: 'textbox', 'aria-multiline': 'true', class: 'gl-prose' },
      handleKeyDown: (_, e) => {
        // 中文输入法组词时的回车用于上屏，不能发送
        if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return false;
        const ed = editorRef.current;
        if (!ed || suggestRef.current?.items.length) return false;
        // 列表和代码块里回车用于换行，⌘/Ctrl+Enter 发送
        if (!(e.metaKey || e.ctrlKey) && (ed.isActive('listItem') || ed.isActive('codeBlock'))) return false;
        void submit(ed);
        return true;
      },
      handlePaste: (_, e) => latest.current.addFiles(e.clipboardData?.files ?? []),
      handleDrop: (_, e) => latest.current.addFiles((e as DragEvent).dataTransfer?.files ?? []),
    },
    onUpdate: ({ editor }) => latest.current.onChange?.(editor.getMarkdown()),
  });
  editorRef.current = editor;

  const state = useEditorState({
    editor,
    // 编辑器尚未创建或已销毁时 state 为空，直接读取会抛错
    selector: ({ editor: e }) => {
      if (!e || e.isDestroyed || !e.state) {
        return { empty: true, bold: false, italic: false, code: false, bullet: false, ordered: false, block: false };
      }
      return {
        empty: !e.getText().trim(),
        bold: e.isActive('bold'),
        italic: e.isActive('italic'),
        code: e.isActive('code'),
        bullet: e.isActive('bulletList'),
        ordered: e.isActive('orderedList'),
        block: e.isActive('codeBlock'),
      };
    },
  });

  // disabled 在挂载后变化时同步给编辑器
  if (editor && !sending && editor.isEditable === disabled) queueMicrotask(() => editor.setEditable(!disabled, false));

  useImperativeHandle(
    ref,
    () => ({
      focus: () => editor?.commands.focus(),
      clear: () => {
        editor?.commands.clearContent(true);
        setFiles([]);
      },
      setContent: (md) => editor?.commands.setContent(md, { contentType: 'markdown', emitUpdate: true }),
      insertText: (text) => editor?.commands.insertContent({ type: 'text', text }),
    }),
    [editor],
  );

  const chain = () => editor?.chain().focus();
  const tools = [
    { label: '粗体', icon: Bold, on: state?.bold, run: () => chain()?.toggleBold().run() },
    { label: '斜体', icon: Italic, on: state?.italic, run: () => chain()?.toggleItalic().run() },
    { label: '行内代码', icon: Code, on: state?.code, run: () => chain()?.toggleCode().run() },
    { label: '无序列表', icon: List, on: state?.bullet, run: () => chain()?.toggleBulletList().run() },
    { label: '有序列表', icon: ListOrdered, on: state?.ordered, run: () => chain()?.toggleOrderedList().run() },
    { label: '代码块', icon: SquareCode, on: state?.block, run: () => chain()?.toggleCodeBlock().run() },
  ];
  const canSend = !disabled && !sending && (!state?.empty || files.length > 0);

  return (
    <div
      className={cn(
        'glass relative rounded-2xl p-2 focus-within:ring-2 focus-within:ring-primary/40',
        disabled && 'opacity-60',
        className,
      )}
    >
      {!!suggest?.items.length && (
        <div
          role="listbox"
          aria-label="提及"
          className="absolute bottom-full left-2 z-20 mb-1 w-64 rounded-xl border border-line bg-surface p-1 shadow-lg"
        >
          {suggest.items.map((m, i) => (
            <button
              type="button"
              role="option"
              aria-selected={i === suggest.index}
              key={m.id}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => suggest.pick(m)}
              className={cn(
                'flex w-full gap-2 rounded-lg px-2 py-1.5 text-left text-sm',
                i === suggest.index && 'bg-hover',
              )}
            >
              <span>{m.label}</span>
              <span className="truncate text-muted">{m.description}</span>
            </button>
          ))}
        </div>
      )}
      {files.length > 0 && (
        <ul aria-label="附件" className="flex flex-wrap gap-1.5 px-1 pb-2">
          {files.map((f, i) => {
            const { Icon, cls } = fileIconMeta(f.name, f.type);
            return (
              <li
                key={`${f.name}-${f.lastModified}-${i}`}
                className="flex h-7 items-center gap-1 rounded-lg bg-fill pl-2 pr-1 text-xs"
              >
                <Icon aria-hidden className={cn('size-4 shrink-0', cls)} />
                <span className="max-w-40 truncate">{f.name}</span>
                <button
                  type="button"
                  aria-label={`移除 ${f.name}`}
                  className="focus-ring flex size-5 shrink-0 items-center justify-center rounded hover:bg-hover"
                  disabled={sending}
                  onClick={() => setFiles((all) => all.filter((_, j) => j !== i))}
                >
                  <X className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <EditorContent editor={editor} className="gl-composer max-h-52 overflow-y-auto px-2 py-1 text-sm" />
      <Toolbar aria-label="消息工具" plain className="mt-1 flex w-full flex-wrap">
        {attachments && (
          <ToolbarButton
            aria-label="添加附件"
            disabled={disabled || sending}
            className="h-7 w-7"
            onClick={() => input.current?.click()}
          >
            <Paperclip />
          </ToolbarButton>
        )}
        <ToolbarButton
          aria-label="格式工具"
          pressed={format}
          disabled={disabled}
          className="h-7 w-7"
          onClick={() => setFormat((v) => !v)}
        >
          <Type />
        </ToolbarButton>
        {format && (
          <>
            <ToolbarSeparator />
            {tools.map((t) => (
              <ToolbarButton
                key={t.label}
                aria-label={t.label}
                pressed={t.on}
                disabled={disabled}
                className="h-7 w-7"
                onClick={t.run}
              >
                <t.icon />
              </ToolbarButton>
            ))}
          </>
        )}
        {actions}
        <ToolbarSpacer />
        <ToolbarButton
          aria-label={loading ? '停止生成' : '发送'}
          disabled={loading ? !onStop : !canSend}
          className="h-7 w-7 rounded-full bg-solid text-primary-fg hover:bg-solid hover:text-primary-fg"
          onClick={() => (loading ? onStop?.() : editor && void submit(editor))}
        >
          {loading ? <Square fill="currentColor" /> : <ArrowUp />}
        </ToolbarButton>
      </Toolbar>
      {attachments && (
        <input
          ref={input}
          type="file"
          hidden
          multiple
          accept={accept}
          aria-label="选择附件"
          onChange={(e) => {
            addFiles(e.target.files ?? []);
            e.target.value = '';
          }}
        />
      )}
    </div>
  );
}
