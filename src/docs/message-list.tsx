import { useEffect, useRef, useState } from 'react';
import { type ChatMessageItem, MessageList } from '../components/ui';
import { DocPage } from './DocPage';

const initial: ChatMessageItem[] = [
  { id: 's1', role: 'system', content: '今天 14:02' },
  { id: 'u1', role: 'user', content: '用一句话解释**毛玻璃**效果。', createdAt: '14:02' },
  {
    id: 'a1',
    role: 'assistant',
    content: '毛玻璃效果通过**背景模糊**与半透明底色，让前景内容保持清晰的同时透出背后的色彩层次。',
    createdAt: '14:02',
  },
];

const reply = '流式输出时，助手消息末尾会显示**闪烁光标**；内容还没到达时先显示三个跳动的点。';

function Demo() {
  const [items, setItems] = useState<ChatMessageItem[]>(initial);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const ask = () => {
    if (busy) return;
    setBusy(true);
    setNote('');
    const now = Date.now();
    const uid = `u-${now}`;
    const aid = `a-${now}`;
    setItems((all) => [
      ...all,
      { id: uid, role: 'user', content: '流式输出是什么效果？', createdAt: '刚刚' },
      { id: aid, role: 'assistant', content: '', streaming: true },
    ]);
    let i = 0;
    timer.current = setInterval(() => {
      i += 3;
      setItems((all) => all.map((m) => (m.id === aid ? { ...m, content: reply.slice(0, i) } : m)));
      if (i >= reply.length) {
        clearInterval(timer.current);
        setItems((all) => all.map((m) => (m.id === aid ? { ...m, streaming: false, createdAt: '刚刚' } : m)));
        setBusy(false);
      }
    }, 60);
  };

  return (
    <div className="w-full max-w-xl space-y-3">
      <MessageList
        items={items}
        onRegenerate={(m) => setNote(`重新生成：${m.id}`)}
        onFeedback={(_, v) => setNote(v === 'up' ? '反馈：有帮助' : '反馈：没帮助')}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={ask}
          disabled={busy}
          className="focus-ring glass h-8 rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-hover disabled:opacity-50"
        >
          {busy ? '生成中…' : '模拟流式回复'}
        </button>
        {note && <span className="text-xs text-muted">{note}</span>}
      </div>
    </div>
  );
}

const demoCode = `const items = [
  { id: "u1", role: "user", content: "用一句话解释**毛玻璃**效果。", createdAt: "14:02" },
  {
    id: "a1",
    role: "assistant",
    content: "毛玻璃效果通过**背景模糊**与半透明底色……",
    streaming: true,
    createdAt: "14:02",
  },
];

<MessageList
  items={items}
  onRegenerate={(m) => regenerate(m.id)}
  onFeedback={(m, v) => rate(m.id, v)}
/>`;

const code = `<MessageList
  items={messages}
  onRegenerate={(m) => regenerate(m)}
  onFeedback={(m, v) => rate(m, v)}
/>`;

export default function MessageListDoc() {
  return (
    <DocPage
      title="MessageList"
      description="对话消息列表：用户消息为右侧气泡，助手消息用 Markdown 渲染并附带复制、重新生成与反馈操作，系统消息居中显示；支持 pending / streaming 状态。"
      demo={<Demo />}
      demoCode={demoCode}
      code={code}
      props={[
        {
          name: 'items',
          type: 'ChatMessageItem[]',
          desc: '消息数组，含 id / role / content，可选 createdAt、streaming、pending、error、actions',
        },
        { name: 'onRegenerate', type: '(item) => void', desc: '显示“重新生成”按钮' },
        {
          name: 'onFeedback',
          type: '(item, "up" | "down") => void',
          desc: '显示“有帮助 / 没帮助”按钮，配合 item.feedback 高亮',
        },
        { name: 'onShare / onSpeak', type: '(item) => void', desc: '显示“分享 / 朗读”按钮' },
        { name: 'renderContent', type: '(item) => ReactNode', desc: '自定义正文渲染，默认 Markdown' },
        { name: 'aria-label', type: 'string', def: '"对话消息"', desc: '列表的无障碍名称' },
      ]}
    />
  );
}
