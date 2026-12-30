import { ArrowLeft, MessagesSquare, Search, Star, Users } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { ChatComposer } from '../components/ui/chat-composer';
import { EmptyState } from '../components/ui/empty-state';
import { Input } from '../components/ui/input';
import { cn } from '../lib/cn';

interface Msg {
  id: number;
  mine?: boolean;
  text: string;
  time: string;
}
interface Chat {
  id: string;
  name: string;
  role: string;
  unread: number;
  starred?: boolean;
  messages: Msg[];
}

const initial: Chat[] = [
  {
    id: 'design',
    name: '设计评审群',
    role: '8 人',
    unread: 2,
    starred: true,
    messages: [
      { id: 1, text: '新版工具栏的间距已经调好了', time: '10:02' },
      { id: 2, mine: true, text: '收到，下午两点过一遍', time: '10:05' },
      { id: 3, text: '好的，我把深色模式的稿子也带上', time: '10:06' },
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

const tabs = [
  { id: 'chats', label: '会话', icon: MessagesSquare },
  { id: 'contacts', label: '通讯录', icon: Users },
  { id: 'starred', label: '星标', icon: Star },
] as const;

const now = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

/** 桌面即时通讯：导航栏 + 会话列表 + 聊天窗口 */
export default function Messenger() {
  const [chats, setChats] = useState(initial);
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('chats');
  const [active, setActive] = useState<string | null>('design');
  const [query, setQuery] = useState('');

  const chat = chats.find((c) => c.id === active);
  const list = chats.filter(
    (c) =>
      (tab !== 'starred' || c.starred) &&
      (c.name + c.messages.map((m) => m.text).join()).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const patch = (id: string, fn: (c: Chat) => Chat) => setChats((all) => all.map((c) => (c.id === id ? fn(c) : c)));
  const open = (id: string) => {
    setActive(id);
    patch(id, (c) => ({ ...c, unread: 0 }));
  };

  return (
    <div className="flex h-[600px] text-sm">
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

      <div className={cn('flex w-full min-w-0 flex-col border-line sm:w-64 sm:border-r', chat && 'max-sm:hidden')}>
        <div className="p-2.5">
          <Input
            icon={<Search />}
            aria-label="搜索"
            placeholder="搜索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto px-1.5">
          {list.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={c.id === active || undefined}
                  onClick={() => open(c.id)}
                  className={cn(
                    'focus-ring flex w-full items-center gap-2.5 rounded-lg p-2 text-left',
                    c.id === active ? 'bg-active' : 'hover:bg-hover',
                  )}
                >
                  <Avatar name={c.name} />
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2">
                      <span className="truncate font-medium">{c.name}</span>
                      {tab !== 'contacts' && <span className="text-xs text-muted">{last.time}</span>}
                    </span>
                    <span className="flex justify-between gap-2 text-xs text-muted">
                      <span className="truncate">{tab === 'contacts' ? c.role : last.text}</span>
                      {c.unread > 0 && <Badge aria-label={`${c.unread} 条未读`}>{c.unread}</Badge>}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {!list.length && <EmptyState title="没有结果" />}
      </div>

      <section aria-label="聊天" className={cn('flex min-w-0 flex-1 flex-col', !chat && 'max-sm:hidden')}>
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
              <span className="text-xs text-muted">{chat.role}</span>
            </header>
            {/* column-reverse 让滚动位置默认贴在最新消息上 */}
            <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-4">
              <ol aria-live="polite" className="flex flex-col gap-3">
                {chat.messages.map((m) => (
                  <li key={m.id} className={cn('flex items-end gap-2', m.mine && 'flex-row-reverse')}>
                    <Avatar size="sm" name={m.mine ? '我' : chat.name} />
                    <p
                      className={cn(
                        'max-w-[75%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2',
                        m.mine ? 'bg-solid text-primary-fg' : 'bg-fill',
                      )}
                    >
                      {m.text}
                    </p>
                    <time className="text-[11px] text-muted">{m.time}</time>
                  </li>
                ))}
              </ol>
            </div>
            <ChatComposer
              key={chat.id}
              className="m-2.5"
              placeholder={`发给 ${chat.name}`}
              attachments={false}
              onSubmit={({ text }) =>
                patch(chat.id, (c) => ({
                  ...c,
                  messages: [...c.messages, { id: c.messages.length + 1, mine: true, text, time: now() }],
                }))
              }
            />
          </>
        ) : (
          <EmptyState className="my-auto" title="选择一个会话" />
        )}
      </section>
    </div>
  );
}
