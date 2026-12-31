import { Search, X } from 'lucide-react';
import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import { Switch } from '../../components/ui/switch';
import type { Chat } from './data';
import { MemberList } from './MemberList';

interface Props {
  chat: Chat;
  onClose: () => void;
  onToggle: (key: 'pinned' | 'muted', value: boolean) => void;
  onTalk: (member: NonNullable<Chat['members']>[number]) => void;
  onHistory: () => void;
  onFiles: () => void;
  onRemove: () => void;
}

export function InfoPanel({ chat, onClose, onToggle, onTalk, onHistory, onFiles, onRemove }: Props) {
  return (
    <aside
      aria-label="会话信息面板"
      className="surface flex w-64 shrink-0 flex-col overflow-y-auto border-l border-line max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-10"
    >
      <div className="relative flex flex-col items-center gap-1 p-4">
        <button
          type="button"
          aria-label="收起会话信息"
          className="focus-ring absolute right-3 top-3 rounded"
          onClick={onClose}
        >
          <X className="size-4" />
        </button>
        <Avatar name={chat.name} size="lg" />
        <h3 className="font-semibold">{chat.name}</h3>
        <span className="text-xs text-muted">{chat.members ? `${chat.members.length} 位成员` : chat.role}</span>
      </div>
      <div className="space-y-3 border-t border-line p-3">
        <Button variant="glass" className="w-full" icon={<Search className="size-4" />} onClick={onHistory}>
          聊天记录
        </Button>
        <Button variant="glass" className="w-full" onClick={onFiles}>
          图片与文件
        </Button>
        {(['pinned', 'muted'] as const).map((key) => (
          <div key={key} className="flex items-center justify-between">
            <span>{key === 'pinned' ? '置顶会话' : '消息免打扰'}</span>
            <Switch
              aria-label={key === 'pinned' ? '置顶会话' : '消息免打扰'}
              checked={!!chat[key]}
              onCheckedChange={(v) => onToggle(key, v)}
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
          <MemberList key={chat.id} members={chat.members} onTalk={onTalk} />
        </div>
      )}
      <div className="mt-auto border-t border-line p-3">
        <Button variant="glass" className="w-full text-danger" onClick={onRemove}>
          删除会话
        </Button>
      </div>
    </aside>
  );
}
