import { Avatar } from '../../components/ui/avatar';
import { Dialog } from '../../components/ui/dialog';
import { SearchList } from '../../components/ui/search-list';
import type { Chat } from './data';

interface Props {
  open: boolean;
  chats: Chat[];
  onPick: (chat: Chat) => void;
  onClose: () => void;
}

export function ForwardDialog({ open, chats, onPick, onClose }: Props) {
  return (
    <Dialog trigger={<button type="button" hidden />} title="转发给" open={open} onOpenChange={(v) => !v && onClose()}>
      <SearchList key={String(open)} label="会话" items={chats} getKey={(c) => c.id} getText={(c) => c.name}>
        {(c) => (
          <button
            type="button"
            onClick={() => onPick(c)}
            className="focus-ring flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-hover"
          >
            <Avatar name={c.name} />
            {c.name}
          </button>
        )}
      </SearchList>
    </Dialog>
  );
}
