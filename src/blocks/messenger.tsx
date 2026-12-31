import {
  ArrowLeft,
  Copy,
  MailOpen,
  MessagesSquare,
  Pin,
  PinOff,
  Search,
  Smile,
  Star,
  Trash2,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Avatar } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { ChatComposer, type ChatComposerHandle } from '../components/ui/chat-composer';
import { ContextMenu } from '../components/ui/context-menu';
import { EmptyState } from '../components/ui/empty-state';
import { ImagePreview } from '../components/ui/image-preview';
import { Input } from '../components/ui/input';
import type { MenuEntry } from '../components/ui/menu';
import { Popover } from '../components/ui/popover';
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
  time: string;
}
interface Chat {
  id: string;
  name: string;
  role: string;
  unread: number;
  starred?: boolean;
  pinned?: boolean;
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
    members: [
      { name: '我', title: '前端工程师', online: true },
      { name: '林晓', title: '产品经理', online: true },
      { name: '周远', title: '后端工程师' },
      { name: '陈可', title: '设计师', online: true },
    ],
    unread: 2,
    starred: true,
    messages: [
      { id: 1, from: '陈可', text: '新版工具栏的间距已经调好了', time: '10:02' },
      { id: 2, mine: true, text: '收到，下午两点过一遍', time: '10:05' },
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
  /** 有成员列表即为群组 */
  members?: Chat['members'];
}

// 通讯录独立于会话：删除会话不会删掉联系人
const contacts: Contact[] = [
  { name: '设计评审群', title: '群聊', members: initial[0].members },
  { name: '林晓', title: '产品经理', online: true, email: 'linxiao@example.com' },
  { name: '周远', title: '后端工程师', email: 'zhouyuan@example.com' },
  { name: '陈可', title: '设计师', online: true, email: 'chenke@example.com' },
];

const tabs = [
  { id: 'chats', label: '会话', icon: MessagesSquare },
  { id: 'contacts', label: '通讯录', icon: Users },
  { id: 'starred', label: '星标', icon: Star },
] as const;

const emojis = '😀 😄 😂 🙂 😉 😍 😎 🤔 😅 😭 😡 😴 👍 👎 👌 🙏 👏 💪 🎉 ❤️ 🔥 ✅ ❓ ☕'.split(' ');

const preview = (m?: Msg) =>
  !m ? '' : m.recalled ? '消息已撤回' : `${m.from ? `${m.from}：` : ''}${m.images ? '[图片] ' : ''}${m.text}`;

const now = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

/** 桌面即时通讯：导航栏 + 会话列表 + 聊天窗口 */
export default function Messenger() {
  const [chats, setChats] = useState(initial);
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('chats');
  const [active, setActive] = useState<string | null>('design');
  const [query, setQuery] = useState('');
  const [panel, setPanel] = useState(false);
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
  const messageMenu = (cid: string, m: Msg): MenuEntry[] => [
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
          <Input
            icon={<Search />}
            aria-label="搜索"
            placeholder="搜索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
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
                            {c.pinned && <Pin role="img" aria-label="已置顶" className="size-3 shrink-0 text-muted" />}
                          </span>
                          <span className="text-xs text-muted">{last?.time}</span>
                        </span>
                        <span className="flex justify-between gap-2 text-xs text-muted">
                          <span className="truncate">{preview(last)}</span>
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
              <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-4 p-6">
                <Avatar name={contact.name} size="lg" />
                <div className="text-center">
                  <h2 className="text-lg font-semibold">{contact.name}</h2>
                  <p className="text-muted">{contact.title}</p>
                </div>
                <dl className="grid w-full grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-line py-4">
                  {contact.members ? (
                    <>
                      <dt className="text-muted">成员</dt>
                      <dd>{contact.members.map((m) => m.name).join('、')}</dd>
                    </>
                  ) : (
                    <>
                      <dt className="text-muted">状态</dt>
                      <dd>{contact.online ? '在线' : '离线'}</dd>
                      <dt className="text-muted">邮箱</dt>
                      <dd className="break-all">{contact.email}</dd>
                    </>
                  )}
                </dl>
                <Button icon={<MessagesSquare className="size-4" />} onClick={() => talkTo(contact)}>
                  发消息
                </Button>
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
                {chat.members && (
                  <button
                    type="button"
                    aria-label="群成员"
                    aria-expanded={panel}
                    className="focus-ring ml-auto rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
                    onClick={() => setPanel((v) => !v)}
                  >
                    <Users className="size-4" />
                  </button>
                )}
              </header>
              {/* column-reverse 让滚动位置默认贴在最新消息上 */}
              <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-4">
                <ol aria-live="polite" className="flex flex-col gap-3">
                  {chat.messages.map((m) =>
                    m.recalled ? (
                      <li key={m.id} className="text-center text-xs text-muted">
                        你撤回了一条消息
                      </li>
                    ) : (
                      <li key={m.id} className={cn('flex items-start gap-2', m.mine && 'flex-row-reverse')}>
                        <Avatar size="sm" name={m.mine ? '我' : (m.from ?? chat.name)} />
                        <div className={cn('flex min-w-0 max-w-[75%] flex-col gap-1', m.mine && 'items-end')}>
                          {m.from && <span className="text-xs text-muted">{m.from}</span>}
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
                              {m.text && (
                                <p
                                  className={cn(
                                    'w-fit whitespace-pre-wrap break-words rounded-2xl px-3 py-2',
                                    m.mine ? 'bg-solid text-primary-fg' : 'bg-fill',
                                  )}
                                >
                                  {m.text}
                                </p>
                              )}
                            </div>
                          </ContextMenu>
                          <time className="text-[11px] text-muted">{m.time}</time>
                        </div>
                      </li>
                    ),
                  )}
                </ol>
              </div>
              <ChatComposer
                key={chat.id}
                ref={composer}
                className="m-2.5"
                placeholder={`发给 ${chat.name}`}
                accept="image/*"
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
                  if (!text && !images.length) return;
                  patch(chat.id, (c) => ({
                    ...c,
                    messages: [
                      ...c.messages,
                      {
                        id: Date.now(),
                        mine: true,
                        text,
                        images: images.length ? images : undefined,
                        time: now(),
                      },
                    ],
                  }));
                }}
              />
            </>
          ) : (
            <EmptyState className="my-auto" title="选择一个会话" />
          )}
        </section>
      )}

      {!inContacts && panel && chat?.members && (
        <aside
          aria-label="群成员列表"
          className="surface flex w-52 shrink-0 flex-col border-l border-line max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-10"
        >
          <div className="flex items-center justify-between p-3">
            <h3 className="font-medium">群成员 · {chat.members.length}</h3>
            <button
              type="button"
              aria-label="收起群成员"
              className="focus-ring rounded"
              onClick={() => setPanel(false)}
            >
              <X className="size-4" />
            </button>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto px-1.5">
            {chat.members.map((p) => (
              <li key={p.name}>
                <button
                  type="button"
                  disabled={p.name === '我'}
                  onClick={() => talkTo(p)}
                  className="focus-ring flex w-full items-center gap-2 rounded-lg p-2 text-left enabled:hover:bg-hover"
                >
                  <Avatar size="sm" name={p.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{p.name}</span>
                    <span className="block truncate text-xs text-muted">{p.title}</span>
                  </span>
                  <span className={cn('text-[11px]', p.online ? 'text-success' : 'text-muted')}>
                    {p.online ? '在线' : '离线'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
