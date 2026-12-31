import { Avatar } from '../../components/ui/avatar';
import { ContextMenu } from '../../components/ui/context-menu';
import { FileCard } from '../../components/ui/file-card';
import { ImagePreview } from '../../components/ui/image-preview';
import type { MenuEntry } from '../../components/ui/menu';
import { cn } from '../../lib/cn';
import type { Chat, Msg } from './data';
import { timeLabel } from './data';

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

interface Props {
  chat: Chat;
  m: Msg;
  grouped: boolean;
  last: boolean;
  menu: MenuEntry[];
  onRetry: () => void;
}

export function MessageItem({ chat, m, grouped, last, menu, onRetry }: Props) {
  return m.recalled ? (
    <li id={`msg-${m.id}`} className="text-center text-xs text-muted">
      你撤回了一条消息
    </li>
  ) : (
    <li id={`msg-${m.id}`} className={cn('flex items-start gap-2', m.mine && 'flex-row-reverse')}>
      <Avatar size="sm" name={m.mine ? '我' : (m.from ?? chat.name)} className={cn(grouped && 'invisible')} />
      <div className={cn('flex min-w-0 max-w-[75%] flex-col gap-1', m.mine && 'items-end')}>
        {m.from && !grouped && <span className="text-xs text-muted">{m.from}</span>}
        <ContextMenu items={menu}>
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
            {m.file && <FileCard name={m.file.name} meta={m.file.size} url={m.file.url} className="w-60" />}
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
          <time>{timeLabel(m.at)}</time>
          {m.forwarded && ' · 转发'}
          {m.mine && m.status === 'sending' && ' · 发送中…'}
          {m.mine && m.status === 'failed' && (
            <button type="button" className="focus-ring ml-1 rounded text-danger" onClick={() => onRetry()}>
              发送失败，点击重发
            </button>
          )}
          {m.mine && !m.status && (chat.members ? ' · 已发送' : !last ? ' · 已读' : ' · 已送达')}
        </span>
      </div>
    </li>
  );
}
