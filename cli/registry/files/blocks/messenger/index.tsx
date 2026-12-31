import { Copy, Forward, MailOpen, Pin, PinOff, Reply, Star, Trash2, Undo2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChatComposerHandle } from '../../components/ui/chat-composer';
import type { MenuEntry } from '../../components/ui/menu';
import { ChatView } from './ChatView';
import { ContactDetail } from './ContactDetail';
import { type Chat, type Contact, contacts, initial, type Msg, preview } from './data';
import { ForwardDialog } from './ForwardDialog';
import { GroupDialog } from './GroupDialog';
import { InfoPanel } from './InfoPanel';
import { RecordsDialog } from './RecordsDialog';
import { Sidebar, type Tab } from './Sidebar';
/** 桌面即时通讯：导航栏 + 会话列表 + 聊天窗口 */
export default function Messenger() {
  const [chats, setChats] = useState(initial);
  const [tab, setTab] = useState<Tab>('chats');
  const [active, setActive] = useState<string | null>('design');
  const [query, setQuery] = useState('');
  const [panel, setPanel] = useState(false);
  const [reply, setReply] = useState<Msg['quote']>();
  const [limit, setLimit] = useState(50);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<'history' | 'files' | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [forward, setForward] = useState<Msg | null>(null);
  const [creating, setCreating] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const composer = useRef<ChatComposerHandle>(null);

  const [viewing, setViewing] = useState<string | null>(null);
  const inContacts = tab === 'contacts';
  const contact = contacts.find((c) => c.name === viewing);
  const chat = chats.find((c) => c.id === active);
  const selected = inContacts ? contact : chat;
  const keyword = query.trim().toLowerCase();
  const people = contacts.filter((c) => (c.name + c.title).toLowerCase().includes(keyword));
  const list = chats
    .filter(
      (c) =>
        (tab !== 'starred' || c.starred) &&
        (c.name + c.messages.map((m) => (m.recalled ? '' : m.text)).join()).toLowerCase().includes(keyword),
    )
    // sort 是稳定的：置顶在前，组内保持原顺序
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  const patch = (id: string, fn: (c: Chat) => Chat) => setChats((all) => all.map((c) => (c.id === id ? fn(c) : c)));
  const open = (id: string) => {
    setActive(id);
    setReply(undefined);
    setLimit(50);
    setRecords(null);
    patch(id, (c) => ({ ...c, unread: 0 }));
  };
  const remove = (id: string) => {
    setChats((all) => all.filter((c) => c.id !== id));
    if (id === active) setActive(null);
  };
  /** 从通讯录或群成员进入聊天：没有会话就新建 */
  const talkTo = ({ name, title, members }: Omit<Contact, 'online' | 'email'>) => {
    const found = chats.find((c) => c.name === name);
    const id = found?.id ?? name;
    if (!found) setChats((all) => [...all, { id, name, role: title, members, unread: 0, messages: [] }]);
    setTab('chats');
    setQuery('');
    setPanel(false);
    open(id);
  };
  const chatMenu = (c: Chat): MenuEntry[] => [
    {
      label: c.pinned ? '取消置顶' : '置顶会话',
      icon: c.pinned ? <PinOff /> : <Pin />,
      onSelect: () => patch(c.id, (x) => ({ ...x, pinned: !x.pinned })),
    },
    {
      label: c.unread ? '标为已读' : '标为未读',
      icon: <MailOpen />,
      onSelect: () => patch(c.id, (x) => ({ ...x, unread: x.unread ? 0 : 1 })),
    },
    {
      label: c.starred ? '取消星标' : '添加星标',
      icon: <Star />,
      onSelect: () => patch(c.id, (x) => ({ ...x, starred: !x.starred })),
    },
    'separator',
    { label: '删除会话', icon: <Trash2 />, danger: true, onSelect: () => remove(c.id) },
  ];
  const editMessage = (cid: string, mid: number, change: Partial<Msg> | null) =>
    patch(cid, (c) => ({
      ...c,
      messages: change
        ? c.messages.map((m) => (m.id === mid ? { ...m, ...change } : m))
        : c.messages.filter((m) => m.id !== mid),
    }));
  /** 模拟发送：离线时失败，可点击重发。接入后端时换成真实请求 */
  const deliver = (cid: string, ids: number[]) => {
    const set = (status: Msg['status']) =>
      setChats((all) =>
        all.map((c) =>
          c.id === cid ? { ...c, messages: c.messages.map((m) => (ids.includes(m.id) ? { ...m, status } : m)) } : c,
        ),
      );
    set('sending');
    setTimeout(() => set(navigator.onLine ? undefined : 'failed'), 600);
  };
  const forwardTo = (target: Chat) => {
    if (!forward) return;
    const id = Date.now();
    const { text, images, file } = forward;
    patch(target.id, (c) => ({
      ...c,
      messages: [...c.messages, { id, mine: true, forwarded: true, text, images, file, at: Date.now() }],
    }));
    deliver(target.id, [id]);
    setForward(null);
    open(target.id);
  };
  const createGroup = (name: string, picked: string[]) => {
    const id = `group-${Date.now()}`;
    const members = [
      { name: '我', title: '前端工程师', online: true },
      ...contacts.filter((c) => picked.includes(c.name)).map(({ name, title, online }) => ({ name, title, online })),
    ];
    setChats((all) => [{ id, name, role: '群聊', members, unread: 0, messages: [] }, ...all]);
    setCreating(false);
    setTab('chats');
    setQuery('');
    open(id);
  };
  /** 跳到某条历史消息：先把它渲染出来再滚动 */
  const jump = (id: number) => {
    if (!chat) return;
    const index = chat.messages.findIndex((m) => m.id === id);
    setLimit((n) => Math.max(n, chat.messages.length - index));
    setRecords(null);
    setTimeout(() => document.getElementById(`msg-${id}`)?.scrollIntoView({ block: 'center' }), 50);
  };
  const messageMenu = (cid: string, m: Msg): MenuEntry[] => [
    { label: '转发', icon: <Forward />, onSelect: () => setForward(m) },
    {
      label: '回复',
      icon: <Reply />,
      onSelect: () => {
        setReply({ name: m.mine ? '我' : (m.from ?? chat?.name ?? ''), text: preview({ ...m, from: undefined }) });
        composer.current?.focus();
      },
    },
    ...['👍', '❤️', '😂'].map((e) => ({
      label: `回应 ${e}`,
      onSelect: () =>
        editMessage(cid, m.id, {
          reactions: m.reactions?.includes(e) ? m.reactions.filter((r) => r !== e) : [...(m.reactions ?? []), e],
        }),
    })),
    'separator' as const,
    {
      label: '复制',
      icon: <Copy />,
      disabled: !m.text,
      onSelect: () => void navigator.clipboard?.writeText(m.text),
    },
    ...(m.mine ? [{ label: '撤回', icon: <Undo2 />, onSelect: () => editMessage(cid, m.id, { recalled: true }) }] : []),
    { label: '删除', icon: <Trash2 />, danger: true, onSelect: () => editMessage(cid, m.id, null) },
  ];

  const send = (text: string, files: File[]) => {
    if (!chat) return;
    const cid = chat.id;
    const images = files
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => ({ url: URL.createObjectURL(file), name: file.name }));
    const docs = files.filter((file) => !file.type.startsWith('image/'));
    if (!text && !files.length) return;
    setReply(undefined);
    const base = { mine: true, at: Date.now() };
    const id = Date.now();
    patch(cid, (c) => ({
      ...c,
      messages: [
        ...c.messages,
        ...(text || images.length
          ? [{ ...base, id, text, quote: reply, images: images.length ? images : undefined }]
          : []),
        ...docs.map((d, i) => ({
          ...base,
          id: id + i + 1,
          text: '',
          file: { name: d.name, size: `${Math.ceil(d.size / 1024)} KB`, url: URL.createObjectURL(d) },
        })),
      ],
    }));
    deliver(cid, [...(text || images.length ? [id] : []), ...docs.map((_, i) => id + i + 1)]);
  };

  return (
    <div className="relative flex h-[600px] text-sm">
      <Sidebar
        tab={tab}
        query={query}
        list={list}
        people={people}
        active={active}
        viewing={viewing}
        drafts={drafts}
        hidden={!!selected}
        menuFor={chatMenu}
        onTab={setTab}
        onQuery={setQuery}
        onOpen={open}
        onView={setViewing}
        onCreate={() => setCreating(true)}
      />
      {inContacts ? (
        <ContactDetail
          contact={contact}
          note={notes[contact?.name ?? ''] ?? ''}
          onNote={(v) => contact && setNotes((n) => ({ ...n, [contact.name]: v }))}
          onView={setViewing}
          onTalk={talkTo}
        />
      ) : (
        <ChatView
          chat={chat}
          limit={limit}
          panel={panel}
          draft={chat && drafts[chat.id]}
          reply={reply}
          composer={composer}
          menuFor={(m) => (chat ? messageMenu(chat.id, m) : [])}
          onBack={() => setActive(null)}
          onTogglePanel={() => setPanel((v) => !v)}
          loading={loading}
          onMore={() => {
            setLoading(true);
            // 模拟拉取上一页
            setTimeout(() => {
              setLimit((n) => n + 50);
              setLoading(false);
            }, 300);
          }}
          onRetry={(id) => chat && deliver(chat.id, [id])}
          onReply={setReply}
          onDraft={(value) => chat && setDrafts((d) => ({ ...d, [chat.id]: value }))}
          onSend={send}
        />
      )}
      {!inContacts && panel && chat && (
        <InfoPanel
          chat={chat}
          onClose={() => setPanel(false)}
          onToggle={(key, value) => patch(chat.id, (c) => ({ ...c, [key]: value }))}
          onTalk={talkTo}
          onHistory={() => setRecords('history')}
          onFiles={() => setRecords('files')}
          onRemove={() => remove(chat.id)}
        />
      )}
      <RecordsDialog key={chat?.id} chat={chat} view={records} onClose={() => setRecords(null)} onJump={jump} />
      <ForwardDialog open={!!forward} chats={chats} onPick={forwardTo} onClose={() => setForward(null)} />
      <GroupDialog open={creating} onOpenChange={setCreating} onCreate={createGroup} />
    </div>
  );
}
