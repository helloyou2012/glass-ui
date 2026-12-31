import {
  ArrowLeft,
  BellOff,
  Copy,
  FileText,
  Forward,
  MailOpen,
  MessagesSquare,
  PanelRight,
  Pin,
  PinOff,
  Plus,
  Reply,
  Search,
  Smile,
  Star,
  Trash2,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import { Fragment, useRef, useState } from 'react';
import { Avatar } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { ChatComposer, type ChatComposerHandle } from '../components/ui/chat-composer';
import { Checkbox } from '../components/ui/checkbox';
import { ContextMenu } from '../components/ui/context-menu';
import { Dialog } from '../components/ui/dialog';
import { EmptyState } from '../components/ui/empty-state';
import { ImagePreview } from '../components/ui/image-preview';
import { Input } from '../components/ui/input';
import type { MenuEntry } from '../components/ui/menu';
import { Popover } from '../components/ui/popover';
import { Switch } from '../components/ui/switch';
import { ToolbarButton } from '../components/ui/toolbar';
import { cn } from '../lib/cn';

interface Msg {
  id: number;
  mine?: boolean;
  /** 群聊里的发送人 */
  from?: string;
  text: string;
  images?: { url: string; name: string }[];
  recalled?: boolean;
  day?: string;
  status?: 'sending' | 'failed';
  forwarded?: boolean;
  file?: { name: string; size: string; url?: string };
  quote?: { name: string; text: string };
  reactions?: string[];
  time: string;
}
interface Chat {
  id: string;
  name: string;
  role: string;
  unread: number;
  starred?: boolean;
  pinned?: boolean;
  muted?: boolean;
  notice?: string;
  /** 有成员列表即为群聊 */
  members?: { name: string; title: string; online?: boolean }[];
  messages: Msg[];
}

const initial: Chat[] = [
  {
    id: 'design',
    name: '设计评审群',
    role: '群聊',
    pinned: true,
    notice: '周四 14:00 评审工具栏与深色模式，请提前看稿。',
    members: [
      { name: '我', title: '前端工程师', online: true },
      { name: '林晓', title: '产品经理', online: true },
      { name: '周远', title: '后端工程师' },
      { name: '陈可', title: '设计师', online: true },
    ],
    unread: 2,
    starred: true,
    messages: [
      { id: 1, from: '陈可', day: '昨天', text: '新版工具栏的间距已经调好了', time: '18:02' },
      { id: 4, from: '陈可', day: '昨天', text: '', file: { name: '工具栏规范.pdf', size: '1.2 MB' }, time: '18:03' },
      { id: 2, mine: true, text: '收到，下午两点过一遍', reactions: ['👍'], time: '10:05' },
      { id: 3, from: '林晓', text: '好的，我把深色模式的稿子也带上', time: '10:06' },
    ],
  },
  {
    id: 'lin',
    name: '林晓',
    role: '产品经理',
    unread: 0,
    messages: [{ id: 1, text: '需求文档发你邮箱了', time: '昨天' }],
  },
  {
    id: 'zhou',
    name: '周远',
    role: '后端工程师',
    unread: 1,
    messages: [{ id: 1, text: '接口联调环境好了', time: '周一' }],
  },
];

interface Contact {
  name: string;
  title: string;
  online?: boolean;
  email?: string;
  dept?: string;
  phone?: string;
  city?: string;
  /** 有成员列表即为群组 */
  members?: Chat['members'];
}

// 通讯录独立于会话：删除会话不会删掉联系人
const contacts: Contact[] = [
  { name: '设计评审群', title: '群聊', members: initial[0].members },
  {
    dept: '产品部',
    phone: '138 0000 0001',
    city: '上海',
    name: '林晓',
    title: '产品经理',
    online: true,
    email: 'linxiao@example.com',
  },
  {
    dept: '研发部',
    phone: '138 0000 0002',
    city: '杭州',
    name: '周远',
    title: '后端工程师',
    email: 'zhouyuan@example.com',
  },
  {
    dept: '设计部',
    phone: '138 0000 0003',
    city: '上海',
    name: '陈可',
    title: '设计师',
    online: true,
    email: 'chenke@example.com',
  },
];

const tabs = [
  { id: 'chats', label: '会话', icon: MessagesSquare },
  { id: 'contacts', label: '通讯录', icon: Users },
  { id: 'starred', label: '星标', icon: Star },
] as const;

const emojis = '😀 😄 😂 🙂 😉 😍 😎 🤔 😅 😭 😡 😴 👍 👎 👌 🙏 👏 💪 🎉 ❤️ 🔥 ✅ ❓ ☕'.split(' ');

const preview = (m?: Msg) =>
  !m
    ? ''
    : m.recalled
      ? '消息已撤回'
      : `${m.from ? `${m.from}：` : ''}${m.images ? '[图片] ' : ''}${m.file ? `[文件] ${m.file.name} ` : ''}${m.text}`;

/** 文本里的网址转成链接 */
const linkify = (text: string) =>
  text.split(/(https?:\/\/[^\s，。]+)/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noreferrer noopener" className="underline">
        {part}
      </a>
    ) : (
      part
    ),
  );

const now = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

/** 桌面即时通讯：导航栏 + 会话列表 + 聊天窗口 */
export default function Messenger() {
  const [chats, setChats] = useState(initial);
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('chats');
  const [active, setActive] = useState<string | null>('design');
  const [query, setQuery] = useState('');
  const [panel, setPanel] = useState(false);
  const [reply, setReply] = useState<Msg['quote']>();
  const [find, setFind] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [forward, setForward] = useState<Msg | null>(null);
  const [creating, setCreating] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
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
    setFind('');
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
      messages: [...c.messages, { id, mine: true, forwarded: true, text, images, file, time: now() }],
    }));
    deliver(target.id, [id]);
    setForward(null);
    open(target.id);
  };
  const createGroup = () => {
    const name = groupName.trim() || ['我', ...picked].join('、');
    const id = `group-${Date.now()}`;
    const members = [
      { name: '我', title: '前端工程师', online: true },
      ...contacts.filter((c) => picked.includes(c.name)).map(({ name, title, online }) => ({ name, title, online })),
    ];
    setChats((all) => [{ id, name, role: '群聊', members, unread: 0, messages: [] }, ...all]);
    setCreating(false);
    setGroupName('');
    setPicked([]);
    setTab('chats');
    setQuery('');
    open(id);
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

  return (
    <div className="relative flex h-[600px] text-sm">
      <nav aria-label="主导航" className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-line py-3">
        <Avatar name="我" />
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-label={t.label}
            title={t.label}
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'focus-ring flex size-(--control-lg) items-center justify-center rounded-xl',
              tab === t.id ? 'bg-active text-primary' : 'text-muted hover:bg-hover hover:text-fg',
            )}
          >
            <t.icon className="size-5" />
          </button>
        ))}
      </nav>

      <div className={cn('flex w-full min-w-0 flex-col border-line sm:w-64 sm:border-r', selected && 'max-sm:hidden')}>
        <div className="p-2.5">
          <div className="flex gap-2">
            <Input
              icon={<Search />}
              aria-label="搜索"
              placeholder="搜索"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button
              variant="glass"
              aria-label="发起群聊"
              title="发起群聊"
              icon={<Plus className="size-4" />}
              onClick={() => setCreating(true)}
            />
          </div>
        </div>
        {inContacts ? (
          <ul aria-label="联系人" className="min-h-0 flex-1 overflow-y-auto px-1.5">
            {people.map((p) => (
              <li key={p.name}>
                <button
                  type="button"
                  aria-current={p.name === viewing || undefined}
                  onClick={() => setViewing(p.name)}
                  className={cn(
                    'focus-ring flex w-full items-center gap-2.5 rounded-lg p-2 text-left',
                    p.name === viewing ? 'bg-active' : 'hover:bg-hover',
                  )}
                >
                  <Avatar name={p.name} />
                  <span className="truncate font-medium">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="min-h-0 flex-1 overflow-y-auto px-1.5">
            {list.map((c) => {
              const last = c.messages.at(-1);
              return (
                <li key={c.id}>
                  <ContextMenu items={chatMenu(c)}>
                    <button
                      type="button"
                      aria-current={c.id === active || undefined}
                      onClick={() => open(c.id)}
                      className={cn(
                        'focus-ring flex w-full items-center gap-2.5 rounded-lg p-2 text-left',
                        c.pinned && 'bg-fill',
                        c.id === active ? 'bg-active' : 'hover:bg-hover',
                      )}
                    >
                      <Avatar name={c.name} />
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-1">
                            <span className="truncate font-medium">{c.name}</span>
                            {c.muted && (
                              <BellOff role="img" aria-label="免打扰" className="size-3 shrink-0 text-muted" />
                            )}
                            {c.pinned && <Pin role="img" aria-label="已置顶" className="size-3 shrink-0 text-muted" />}
                          </span>
                          <span className="text-xs text-muted">{last?.time}</span>
                        </span>
                        <span className="flex justify-between gap-2 text-xs text-muted">
                          <span className="truncate">
                            {drafts[c.id] && c.id !== active ? (
                              <>
                                <span className="text-danger">[草稿]</span> {drafts[c.id]}
                              </>
                            ) : (
                              preview(last)
                            )}
                          </span>
                          {c.unread > 0 && <Badge aria-label={`${c.unread} 条未读`}>{c.unread}</Badge>}
                        </span>
                      </span>
                    </button>
                  </ContextMenu>
                </li>
              );
            })}
          </ul>
        )}
        {!(inContacts ? people : list).length && <EmptyState title="没有结果" />}
      </div>

      {inContacts ? (
        <section aria-label="联系人详情" className={cn('flex min-w-0 flex-1 flex-col', !contact && 'max-sm:hidden')}>
          {contact ? (
            <>
              <button
                type="button"
                aria-label="返回列表"
                className="focus-ring m-3 self-start rounded sm:hidden"
                onClick={() => setViewing(null)}
              >
                <ArrowLeft className="size-4" />
              </button>
              <div className="min-h-0 flex-1 overflow-y-auto p-6">
                <div className="mx-auto max-w-lg space-y-5">
                  <div className="flex items-center gap-4">
                    <Avatar name={contact.name} size="lg" className="size-20 text-2xl" />
                    <div className="min-w-0">
                      <h2 className="text-xl font-semibold">{contact.name}</h2>
                      <p className="text-muted">{[contact.dept, contact.title].filter(Boolean).join(' · ')}</p>
                      {!contact.members && (
                        <p className={cn('text-xs', contact.online ? 'text-success' : 'text-muted')}>
                          ● {contact.online ? '在线' : '离线'}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button icon={<MessagesSquare className="size-4" />} onClick={() => talkTo(contact)}>
                      发消息
                    </Button>
                    {contact.email && (
                      <Button
                        variant="glass"
                        icon={<Copy className="size-4" />}
                        onClick={() => void navigator.clipboard?.writeText(contact.email ?? '')}
                      >
                        复制邮箱
                      </Button>
                    )}
                  </div>
                  <dl className="grid grid-cols-[5rem_1fr] gap-y-3 rounded-xl border border-line p-4">
                    {(contact.members
                      ? [['成员', contact.members.map((m) => m.name).join('、')]]
                      : [
                          ['邮箱', contact.email],
                          ['手机', contact.phone],
                          ['部门', contact.dept],
                          ['所在地', contact.city],
                        ]
                    ).map(([k, v]) => (
                      <Fragment key={k}>
                        <dt className="text-muted">{k}</dt>
                        <dd className="break-all">{v}</dd>
                      </Fragment>
                    ))}
                  </dl>
                  <Input
                    aria-label="备注"
                    placeholder="添加备注"
                    value={notes[contact.name] ?? ''}
                    onChange={(e) => setNotes((n) => ({ ...n, [contact.name]: e.target.value }))}
                  />
                  {!contact.members && (
                    <div>
                      <h3 className="mb-2 text-xs text-muted">共同群组</h3>
                      {contacts
                        .filter((g) => g.members?.some((m) => m.name === contact.name))
                        .map((g) => (
                          <button
                            key={g.name}
                            type="button"
                            onClick={() => setViewing(g.name)}
                            className="focus-ring flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-hover"
                          >
                            <Avatar name={g.name} />
                            {g.name}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <EmptyState className="my-auto" title="选择一位联系人" />
          )}
        </section>
      ) : (
        <section aria-label="聊天" className={cn('flex min-w-0 flex-1 flex-col', !selected && 'max-sm:hidden')}>
          {chat ? (
            <>
              <header className="flex items-center gap-2 border-b border-line px-4 py-3">
                <button
                  type="button"
                  aria-label="返回列表"
                  className="focus-ring rounded sm:hidden"
                  onClick={() => setActive(null)}
                >
                  <ArrowLeft className="size-4" />
                </button>
                <h2 className="font-semibold">{chat.name}</h2>
                <span className="text-xs text-muted">{chat.members ? `${chat.members.length} 人` : chat.role}</span>
                <button
                  type="button"
                  aria-label="会话信息"
                  aria-expanded={panel}
                  className="focus-ring ml-auto rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
                  onClick={() => setPanel((v) => !v)}
                >
                  <PanelRight className="size-4" />
                </button>
              </header>
              {/* column-reverse 让滚动位置默认贴在最新消息上 */}
              <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-4">
                <ol aria-live="polite" className="flex flex-col gap-3">
                  {chat.messages.map((m, i) => {
                    const prev = chat.messages[i - 1];
                    const newDay = !prev || prev.day !== m.day;
                    // 同一人的连续消息合并头像和名字
                    const grouped = !newDay && !prev.recalled && prev.mine === m.mine && prev.from === m.from;
                    const row = m.recalled ? (
                      <li key={m.id} className="text-center text-xs text-muted">
                        你撤回了一条消息
                      </li>
                    ) : (
                      <li key={m.id} className={cn('flex items-start gap-2', m.mine && 'flex-row-reverse')}>
                        <Avatar
                          size="sm"
                          name={m.mine ? '我' : (m.from ?? chat.name)}
                          className={cn(grouped && 'invisible')}
                        />
                        <div className={cn('flex min-w-0 max-w-[75%] flex-col gap-1', m.mine && 'items-end')}>
                          {m.from && !grouped && <span className="text-xs text-muted">{m.from}</span>}
                          <ContextMenu items={messageMenu(chat.id, m)}>
                            <div className={cn('flex flex-col gap-1', m.mine && 'items-end')}>
                              {m.images?.map((img) => (
                                <ImagePreview
                                  key={img.url}
                                  src={img.url}
                                  alt={img.name}
                                  className="block max-w-52 overflow-hidden rounded-xl"
                                  imgClassName="h-auto max-h-52"
                                />
                              ))}
                              {m.quote && (
                                <blockquote className="max-w-full truncate rounded-lg border-l-2 border-primary bg-fill px-2 py-1 text-xs text-muted">
                                  {m.quote.name}：{m.quote.text}
                                </blockquote>
                              )}
                              {m.file && (
                                <a
                                  href={m.file.url}
                                  download={m.file.name}
                                  className="surface flex w-60 items-center gap-3 rounded-xl border border-line p-3"
                                >
                                  <FileText className="size-8 shrink-0 text-primary" />
                                  <span className="min-w-0">
                                    <span className="block truncate">{m.file.name}</span>
                                    <span className="text-xs text-muted">{m.file.size}</span>
                                  </span>
                                </a>
                              )}
                              {m.text && (
                                <p
                                  className={cn(
                                    'w-fit whitespace-pre-wrap break-words rounded-2xl px-3 py-2',
                                    m.mine ? 'bg-solid text-primary-fg' : 'bg-fill',
                                  )}
                                >
                                  {linkify(m.text)}
                                </p>
                              )}
                            </div>
                          </ContextMenu>
                          {!!m.reactions?.length && (
                            <ul aria-label="表情回应" className="flex gap-1">
                              {m.reactions.map((r) => (
                                <li key={r} className="rounded-full bg-fill px-2 py-0.5 text-xs">
                                  {r} 1
                                </li>
                              ))}
                            </ul>
                          )}
                          <span className="text-[11px] text-muted">
                            <time>{m.time}</time>
                            {m.forwarded && ' · 转发'}
                            {m.mine && m.status === 'sending' && ' · 发送中…'}
                            {m.mine && m.status === 'failed' && (
                              <button
                                type="button"
                                className="focus-ring ml-1 rounded text-danger"
                                onClick={() => deliver(chat.id, [m.id])}
                              >
                                发送失败，点击重发
                              </button>
                            )}
                            {m.mine &&
                              !m.status &&
                              (chat.members ? ' · 已发送' : i < chat.messages.length - 1 ? ' · 已读' : ' · 已送达')}
                          </span>
                        </div>
                      </li>
                    );
                    return (
                      <Fragment key={m.id}>
                        {newDay && <li className="text-center text-xs text-muted">{m.day ?? '今天'}</li>}
                        {row}
                      </Fragment>
                    );
                  })}
                </ol>
              </div>
              {reply && (
                <div className="mx-2.5 flex items-center gap-2 rounded-lg bg-fill px-3 py-1.5 text-xs text-muted">
                  <Reply className="size-3.5" />
                  <span className="min-w-0 flex-1 truncate">
                    回复 {reply.name}：{reply.text}
                  </span>
                  <button
                    type="button"
                    aria-label="取消回复"
                    className="focus-ring rounded"
                    onClick={() => setReply(undefined)}
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )}
              <ChatComposer
                key={chat.id}
                ref={composer}
                defaultValue={drafts[chat.id]}
                onChange={(value) => setDrafts((d) => ({ ...d, [chat.id]: value }))}
                className="m-2.5"
                placeholder={`发给 ${chat.name}`}
                mentions={chat.members?.filter((p) => p.name !== '我').map((p) => ({ id: p.name, label: p.name }))}
                actions={
                  <Popover
                    className="w-64 p-2"
                    trigger={
                      <ToolbarButton aria-label="表情">
                        <Smile />
                      </ToolbarButton>
                    }
                  >
                    <div className="grid grid-cols-6 gap-1">
                      {emojis.map((e) => (
                        <button
                          key={e}
                          type="button"
                          aria-label={`插入表情 ${e}`}
                          className="focus-ring rounded-md p-1 text-xl hover:bg-hover"
                          onClick={() => composer.current?.insertText(e)}
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  </Popover>
                }
                onSubmit={({ text, files }) => {
                  const images = files
                    .filter((file) => file.type.startsWith('image/'))
                    .map((file) => ({ url: URL.createObjectURL(file), name: file.name }));
                  const docs = files.filter((file) => !file.type.startsWith('image/'));
                  if (!text && !files.length) return;
                  setReply(undefined);
                  const base = { mine: true, time: now() };
                  const id = Date.now();
                  patch(chat.id, (c) => ({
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
                  deliver(chat.id, [...(text || images.length ? [id] : []), ...docs.map((_, i) => id + i + 1)]);
                }}
              />
            </>
          ) : (
            <EmptyState className="my-auto" title="选择一个会话" />
          )}
        </section>
      )}

      {!inContacts && panel && chat && (
        <aside
          aria-label="会话信息面板"
          className="surface flex w-64 shrink-0 flex-col overflow-y-auto border-l border-line max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-10"
        >
          <div className="relative flex flex-col items-center gap-1 p-4">
            <button
              type="button"
              aria-label="收起会话信息"
              className="focus-ring absolute right-3 top-3 rounded"
              onClick={() => setPanel(false)}
            >
              <X className="size-4" />
            </button>
            <Avatar name={chat.name} size="lg" />
            <h3 className="font-semibold">{chat.name}</h3>
            <span className="text-xs text-muted">{chat.members ? `${chat.members.length} 位成员` : chat.role}</span>
          </div>
          <div className="space-y-3 border-t border-line p-3">
            <Input
              icon={<Search />}
              aria-label="查找聊天记录"
              placeholder="查找聊天记录"
              value={find}
              onChange={(e) => setFind(e.target.value)}
            />
            {find.trim() && (
              <ul aria-label="查找结果" className="space-y-1 text-xs">
                {chat.messages
                  .filter((m) => !m.recalled && m.text.toLowerCase().includes(find.trim().toLowerCase()))
                  .map((m) => (
                    <li key={m.id} className="rounded-lg bg-fill p-2">
                      <span className="text-muted">
                        {m.mine ? '我' : (m.from ?? chat.name)} · {m.day ?? '今天'} {m.time}
                      </span>
                      <p className="line-clamp-2">{m.text}</p>
                    </li>
                  ))}
              </ul>
            )}
            {(['pinned', 'muted'] as const).map((key) => (
              <div key={key} className="flex items-center justify-between">
                <span>{key === 'pinned' ? '置顶会话' : '消息免打扰'}</span>
                <Switch
                  aria-label={key === 'pinned' ? '置顶会话' : '消息免打扰'}
                  checked={!!chat[key]}
                  onCheckedChange={(v) => patch(chat.id, (c) => ({ ...c, [key]: v }))}
                />
              </div>
            ))}
          </div>
          {chat.notice && (
            <div className="border-t border-line p-3">
              <h4 className="mb-1 text-xs text-muted">群公告</h4>
              <p>{chat.notice}</p>
            </div>
          )}
          {chat.members && (
            <div className="border-t border-line p-3">
              <h4 className="mb-2 text-xs text-muted">群成员</h4>
              <ul className="grid grid-cols-4 gap-2">
                {chat.members.map((p) => (
                  <li key={p.name}>
                    <button
                      type="button"
                      disabled={p.name === '我'}
                      title={`${p.title} · ${p.online ? '在线' : '离线'}`}
                      onClick={() => talkTo(p)}
                      className="focus-ring flex w-full flex-col items-center gap-1 rounded-lg py-1 enabled:hover:bg-hover"
                    >
                      <Avatar name={p.name} className={cn(!p.online && 'opacity-50')} />
                      <span className="w-full truncate text-xs">{p.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="border-t border-line p-3">
            <h4 className="mb-2 text-xs text-muted">图片与文件</h4>
            <div className="grid grid-cols-3 gap-1">
              {chat.messages.flatMap((m) =>
                m.recalled
                  ? []
                  : (m.images ?? []).map((img) => (
                      <ImagePreview
                        key={img.url}
                        src={img.url}
                        alt={img.name}
                        className="block aspect-square overflow-hidden rounded-lg"
                      />
                    )),
              )}
            </div>
            <ul className="mt-1 space-y-1">
              {chat.messages.map(
                (m) =>
                  m.file &&
                  !m.recalled && (
                    <li key={m.id} className="flex items-center gap-2 text-xs">
                      <FileText className="size-4 shrink-0 text-primary" />
                      <span className="truncate">{m.file.name}</span>
                    </li>
                  ),
              )}
            </ul>
          </div>
          <div className="mt-auto border-t border-line p-3">
            <Button variant="glass" className="w-full text-danger" onClick={() => remove(chat.id)}>
              删除会话
            </Button>
          </div>
        </aside>
      )}

      <Dialog
        trigger={<button type="button" hidden />}
        title="转发给"
        open={!!forward}
        onOpenChange={(v) => !v && setForward(null)}
      >
        <ul className="max-h-64 overflow-y-auto">
          {chats.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => forwardTo(c)}
                className="focus-ring flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-hover"
              >
                <Avatar name={c.name} />
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
      <Dialog
        trigger={<button type="button" hidden />}
        title="发起群聊"
        open={creating}
        onOpenChange={setCreating}
        footer={
          <Button disabled={picked.length < 2} onClick={createGroup}>
            创建（{picked.length}）
          </Button>
        }
      >
        <div className="space-y-3">
          <Input
            aria-label="群名称"
            placeholder="群名称（选填）"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
          <p className="text-xs text-muted">至少选择 2 位联系人</p>
          {contacts
            .filter((c) => !c.members)
            .map((c) => (
              <div key={c.name}>
                <Checkbox
                  label={c.name}
                  checked={picked.includes(c.name)}
                  onCheckedChange={(v) => setPicked((p) => (v ? [...p, c.name] : p.filter((n) => n !== c.name)))}
                />
              </div>
            ))}
        </div>
      </Dialog>
    </div>
  );
}
