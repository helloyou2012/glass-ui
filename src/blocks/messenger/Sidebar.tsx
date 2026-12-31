import { BellOff, MessagesSquare, Pin, Plus, Search, Star, Users } from 'lucide-react';
import { Avatar } from '../../components/ui/avatar';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { ContextMenu } from '../../components/ui/context-menu';
import { EmptyState } from '../../components/ui/empty-state';
import { Input } from '../../components/ui/input';
import type { MenuEntry } from '../../components/ui/menu';
import { cn } from '../../lib/cn';
import { type Chat, type Contact, listTime, preview } from './data';

const tabs = [
  { id: 'chats', label: '会话', icon: MessagesSquare },
  { id: 'contacts', label: '通讯录', icon: Users },
  { id: 'starred', label: '星标', icon: Star },
] as const;

export type Tab = (typeof tabs)[number]['id'];

interface Props {
  tab: Tab;
  query: string;
  list: Chat[];
  people: Contact[];
  active: string | null;
  viewing: string | null;
  drafts: Record<string, string>;
  hidden: boolean;
  menuFor: (chat: Chat) => MenuEntry[];
  onTab: (tab: Tab) => void;
  onQuery: (query: string) => void;
  onOpen: (id: string) => void;
  onView: (name: string) => void;
  onCreate: () => void;
}

export function Sidebar(props: Props) {
  const { tab, query, list, people, active, viewing, drafts, hidden, menuFor } = props;
  const { onTab, onQuery, onOpen, onView, onCreate } = props;
  const inContacts = tab === 'contacts';
  return (
    <>
      <nav aria-label="主导航" className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-line py-3">
        <Avatar name="我" />
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-label={t.label}
            title={t.label}
            aria-pressed={tab === t.id}
            onClick={() => onTab(t.id)}
            className={cn(
              'focus-ring flex size-(--control-lg) items-center justify-center rounded-xl',
              tab === t.id ? 'bg-active text-primary' : 'text-muted hover:bg-hover hover:text-fg',
            )}
          >
            <t.icon className="size-5" />
          </button>
        ))}
      </nav>

      <div className={cn('flex w-full min-w-0 flex-col border-line sm:w-64 sm:border-r', hidden && 'max-sm:hidden')}>
        <div className="p-2.5">
          <div className="flex gap-2">
            <Input
              icon={<Search />}
              aria-label="搜索"
              placeholder="搜索"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
            />
            <Button
              variant="glass"
              aria-label="发起群聊"
              title="发起群聊"
              icon={<Plus className="size-4" />}
              onClick={onCreate}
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
                  onClick={() => onView(p.name)}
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
                  <ContextMenu items={menuFor(c)}>
                    <button
                      type="button"
                      aria-current={c.id === active || undefined}
                      onClick={() => onOpen(c.id)}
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
                          <span className="text-xs text-muted">{last && listTime(last.at)}</span>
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
    </>
  );
}
