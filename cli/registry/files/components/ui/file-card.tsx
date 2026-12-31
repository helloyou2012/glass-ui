import { File, FileSpreadsheet, FileText, FileVideo } from 'lucide-react';
import { cn } from '../../lib/cn';

export type FileKind = 'doc' | 'sheet' | 'media' | 'other';

export function fileKind(name: string): FileKind {
  if (/\.(pdf|docx?|md|txt|pptx?)$/i.test(name)) return 'doc';
  if (/\.(xlsx?|csv)$/i.test(name)) return 'sheet';
  if (/\.(mp4|mov|mp3|wav)$/i.test(name)) return 'media';
  return 'other';
}

const icons = { doc: FileText, sheet: FileSpreadsheet, media: FileVideo, other: File };

export interface FileCardProps {
  name: string;
  meta?: string;
  url?: string;
  className?: string;
}

/** 文件卡片：按扩展名显示图标，有 url 时可下载 */
export function FileCard({ name, meta, url, className }: FileCardProps) {
  const Icon = icons[fileKind(name)];
  return (
    <a
      href={url}
      download={name}
      className={cn('surface flex w-full items-center gap-3 rounded-xl border border-line p-3', className)}
    >
      <Icon className="size-8 shrink-0 text-primary" />
      <span className="min-w-0 text-left">
        <span className="block truncate">{name}</span>
        {meta && <span className="block truncate text-xs text-muted">{meta}</span>}
      </span>
    </a>
  );
}
