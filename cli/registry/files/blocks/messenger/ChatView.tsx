import { ArrowLeft, PanelRight, Reply, Smile, X } from 'lucide-react';
import { Fragment } from 'react';
import { ChatComposer, type ChatComposerHandle } from '../../components/ui/chat-composer';
import { EmptyState } from '../../components/ui/empty-state';
import type { MenuEntry } from '../../components/ui/menu';
import { Popover } from '../../components/ui/popover';
import { ToolbarButton } from '../../components/ui/toolbar';
import { cn } from '../../lib/cn';
import type { Chat, Msg } from './data';
import { dayLabel } from './data';
import { MessageItem } from './MessageItem';

const emojis = '😀 😄 😂 🙂 😉 😍 😎 🤔 😅 😭 😡 😴 👍 👎 👌 🙏 👏 💪 🎉 ❤️ 🔥 ✅ ❓ ☕'.split(' ');

interface Props {
  chat?: Chat;
  limit: number;
  loading: boolean;
  panel: boolean;
  draft?: string;
  reply?: Msg['quote'];
  composer: React.RefObject<ChatComposerHandle | null>;
  menuFor: (m: Msg) => MenuEntry[];
  onBack: () => void;
  onTogglePanel: () => void;
  onMore: () => void;
  onRetry: (id: number) => void;
  onReply: (reply?: Msg['quote']) => void;
  onDraft: (value: string) => void;
  onSend: (text: string, files: File[]) => void;
}

export function ChatView(props: Props) {
  const { chat, limit, loading, panel, draft, reply, composer, menuFor } = props;
  const { onBack, onTogglePanel, onMore, onRetry, onReply, onDraft, onSend } = props;
  return (
    <section aria-label="聊天" className={cn('flex min-w-0 flex-1 flex-col', !chat && 'max-sm:hidden')}>
      {chat ? (
        <>
          <header className="flex items-center gap-2 border-b border-line px-4 py-3">
            <button
              type="button"
              aria-label="返回列表"
              className="focus-ring rounded sm:hidden"
              onClick={() => onBack()}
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
              onClick={() => onTogglePanel()}
            >
              <PanelRight className="size-4" />
            </button>
          </header>
          {/* column-reverse 让滚动位置默认贴在最新消息上 */}
          <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-4">
            <ol aria-live="polite" className="flex flex-col gap-3">
              {chat.messages.length > limit && (
                <li className="text-center">
                  <button
                    type="button"
                    className="focus-ring rounded text-xs text-primary"
                    disabled={loading}
                    onClick={onMore}
                  >
                    {loading ? '加载中…' : '加载更早消息'}
                  </button>
                </li>
              )}
              {chat.messages.slice(-limit).map((m, i, shown) => {
                const prev = shown[i - 1];
                const newDay = !prev || dayLabel(prev.at) !== dayLabel(m.at);
                // 同一人的连续消息合并头像和名字
                const grouped = !newDay && !prev.recalled && prev.mine === m.mine && prev.from === m.from;
                return (
                  <Fragment key={m.id}>
                    {newDay && <li className="text-center text-xs text-muted">{dayLabel(m.at)}</li>}
                    <MessageItem
                      chat={chat}
                      m={m}
                      grouped={grouped}
                      last={i === shown.length - 1}
                      menu={menuFor(m)}
                      onRetry={() => onRetry(m.id)}
                    />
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
                onClick={() => onReply(undefined)}
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}
          <ChatComposer
            key={chat.id}
            ref={composer}
            defaultValue={draft}
            onChange={onDraft}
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
            onSubmit={({ text, files }) => onSend(text, files)}
          />
        </>
      ) : (
        <EmptyState className="my-auto" title="选择一个会话" />
      )}
    </section>
  );
}
