import { useState } from 'react';
import { ChatComposer, type ChatMessage, Markdown } from '../components/ui';
import { DocPage } from './DocPage';

const people = [
  { id: 'coder', label: '代码助手', description: '写代码与评审' },
  { id: 'writer', label: '写作助手', description: '润色与翻译' },
];

function Demo() {
  const [sent, setSent] = useState<ChatMessage | null>(null);
  return (
    <div className="w-full max-w-xl space-y-3">
      {sent && (
        <div className="glass rounded-xl p-3 text-sm">
          <Markdown>{sent.markdown || `（${sent.files.length} 个附件）`}</Markdown>
        </div>
      )}
      <ChatComposer mentions={people} onSubmit={setSent} />
    </div>
  );
}

const code = `<ChatComposer
  mentions={[{ id: 'coder', label: '代码助手' }]}
  loading={streaming}
  onStop={abort}
  onSubmit={async ({ markdown, mentions, files }) => {
    await send(markdown, mentions, files); // reject 时输入内容会保留
  }}
/>`;

export default function ChatComposerDoc() {
  return (
    <DocPage
      title="ChatComposer"
      description="基于 Tiptap 的对话输入框。Enter 发送，Shift+Enter 换行，列表和代码块内用 ⌘/Ctrl+Enter 发送；支持中文输入法、@提及、粘贴与拖入附件。"
      demo={<Demo />}
      demoCode={`const [sent, setSent] = useState(null);

<ChatComposer mentions={[{ id: "coder", label: "代码助手" }]} onSubmit={setSent} />`}
      code={code}
      props={[
        { name: 'onSubmit', type: '(msg) => void | Promise', desc: 'msg 含 markdown、text、mentions、files' },
        { name: 'loading / onStop', type: 'boolean / () => void', desc: '生成中显示停止按钮' },
        { name: 'mentions', type: 'MentionItem[]', desc: '输入 @ 时的候选项' },
        { name: 'attachments / accept / maxFiles', type: 'boolean / string / number', desc: '附件设置' },
        { name: 'ref', type: 'ChatComposerHandle', desc: 'focus / clear / setContent' },
      ]}
    />
  );
}
