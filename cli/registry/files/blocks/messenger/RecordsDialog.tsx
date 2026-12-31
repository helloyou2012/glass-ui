import { useState } from 'react';
import { Dialog } from '../../components/ui/dialog';
import { FileCard, fileKind } from '../../components/ui/file-card';
import { ImagePreview } from '../../components/ui/image-preview';
import { SearchList } from '../../components/ui/search-list';
import { Segmented } from '../../components/ui/segmented';
import { type Chat, preview, senderOf } from './data';

const kinds = [
  { value: 'image', label: '图片' },
  { value: 'doc', label: '文档' },
  { value: 'sheet', label: '表格' },
  { value: 'media', label: '音视频' },
  { value: 'other', label: '其他' },
];

interface Props {
  chat?: Chat;
  view: 'history' | 'files' | null;
  onClose: () => void;
  onJump: (id: number) => void;
}

/** 聊天记录检索（关键词 + 发送人）与按类型分类的群文件 */
export function RecordsDialog({ chat, view, onClose, onJump }: Props) {
  const [sender, setSender] = useState('');
  const [kind, setKind] = useState('doc');
  const messages = chat ? chat.messages.filter((m) => !m.recalled).reverse() : [];
  const senders = chat ? [...new Set(messages.map((m) => senderOf(chat, m)))] : [];
  const images = messages.flatMap((m) => m.images ?? []);
  const files = messages.filter((m) => m.file && fileKind(m.file.name) === kind);
  return (
    <Dialog
      trigger={<button type="button" hidden />}
      title={view === 'files' ? '图片与文件' : '聊天记录'}
      open={!!view && !!chat}
      onOpenChange={(v) => !v && onClose()}
    >
      {chat && view === 'history' && (
        <div className="space-y-2">
          <select
            aria-label="发送人"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            className="focus-ring surface w-full rounded-lg border border-line p-1.5 text-sm"
          >
            <option value="">全部发送人</option>
            {senders.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <SearchList
            key={sender}
            label="聊天记录"
            items={messages.filter((m) => !sender || senderOf(chat, m) === sender)}
            getKey={(m) => m.id}
            getText={(m) => m.text + (m.file?.name ?? '')}
          >
            {(m) => (
              <button
                type="button"
                onClick={() => onJump(m.id)}
                className="focus-ring block w-full rounded-lg p-2 text-left text-xs hover:bg-hover"
              >
                <span className="text-muted">
                  {senderOf(chat, m)} · {m.day ?? '今天'} {m.time}
                </span>
                <span className="line-clamp-2 text-sm">{preview({ ...m, from: undefined })}</span>
              </button>
            )}
          </SearchList>
        </div>
      )}
      {chat && view === 'files' && (
        <div className="space-y-3">
          <Segmented size="sm" aria-label="文件类型" value={kind} onValueChange={setKind} options={kinds} />
          {kind === 'image' ? (
            <div className="grid max-h-72 grid-cols-4 gap-1 overflow-y-auto">
              {images.map((img) => (
                <ImagePreview
                  key={img.url}
                  src={img.url}
                  alt={img.name}
                  className="block aspect-square overflow-hidden rounded-lg"
                />
              ))}
              {!images.length && <p className="col-span-4 py-4 text-center text-xs text-muted">暂无图片</p>}
            </div>
          ) : (
            <SearchList key={kind} label="文件" items={files} getKey={(m) => m.id} getText={(m) => m.file?.name ?? ''}>
              {(m) => (
                <FileCard
                  name={m.file?.name ?? ''}
                  url={m.file?.url}
                  meta={`${m.file?.size} · ${senderOf(chat, m)} · ${m.day ?? '今天'}`}
                  className="mb-1.5"
                />
              )}
            </SearchList>
          )}
        </div>
      )}
    </Dialog>
  );
}
