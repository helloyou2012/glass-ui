import { useState } from 'react';
import type { DateRange } from '../../components/ui/calendar';
import { DateRangePicker } from '../../components/ui/date-range-picker';
import { Dialog } from '../../components/ui/dialog';
import { FileCard } from '../../components/ui/file-card';
import { ImagePreview } from '../../components/ui/image-preview';
import { SearchList } from '../../components/ui/search-list';
import { Segmented } from '../../components/ui/segmented';
import { searchMessages } from './api';
import { type Chat, dayLabel, preview, senderOf, timeLabel } from './data';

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
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const messages = chat ? chat.messages.filter((m) => !m.recalled).reverse() : [];
  const senders = chat ? [...new Set(messages.map((m) => senderOf(chat, m)))] : [];
  const images = messages.flatMap((m) => m.images ?? []);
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
          <DateRangePicker value={range} onValueChange={setRange} placeholder="全部日期" />
          {(range.from || sender) && (
            <button
              type="button"
              className="focus-ring rounded text-xs text-primary"
              onClick={() => {
                setSender('');
                setRange({ from: null, to: null });
              }}
            >
              清除筛选
            </button>
          )}
          <SearchList
            key={`${sender}-${range.from?.getTime()}-${range.to?.getTime()}`}
            label="聊天记录"
            load={(keyword, cursor) => searchMessages(chat.messages, chat.name, { keyword, cursor, sender, ...range })}
            getKey={(m) => m.id}
          >
            {(m) => (
              <button
                type="button"
                onClick={() => onJump(m.id)}
                className="focus-ring block w-full rounded-lg p-2 text-left text-xs hover:bg-hover"
              >
                <span className="text-muted">
                  {senderOf(chat, m)} · {dayLabel(m.at)} {timeLabel(m.at)}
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
            <SearchList
              key={kind}
              label="文件"
              load={(keyword, cursor) => searchMessages(chat.messages, chat.name, { keyword, cursor, kind })}
              getKey={(m) => m.id}
            >
              {(m) => (
                <FileCard
                  name={m.file?.name ?? ''}
                  url={m.file?.url}
                  meta={`${m.file?.size} · ${senderOf(chat, m)} · ${dayLabel(m.at)}`}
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
