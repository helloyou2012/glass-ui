import { File as FileIcon, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export interface FileUploadProps {
  value: File[];
  onValueChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  /** 单文件大小上限（字节） */
  maxSize?: number;
  className?: string;
}

const size = (n: number) =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`;

/** 拖拽或点击上传，仅管理文件列表，上传请求由业务自行发起 */
export function FileUpload({ value, onValueChange, accept, multiple = true, maxSize, className }: FileUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const take = (list: FileList | null) => {
    if (!list) return;
    const files = [...list];
    const ok = files.filter((f) => !maxSize || f.size <= maxSize);
    setError(maxSize && ok.length < files.length ? `部分文件超过 ${size(maxSize)}，已忽略` : null);
    onValueChange(multiple ? [...value, ...ok] : ok.slice(0, 1));
  };

  return (
    <div className={cn('w-full', className)}>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          take(e.dataTransfer.files);
        }}
        className={cn(
          'focus-ring glass flex w-full flex-col items-center gap-2 rounded-xl border-dashed px-4 py-8 text-center transition-colors',
          drag && 'border-primary bg-primary/10',
        )}
      >
        <UploadCloud className="size-6 text-muted" />
        <span className="text-[13px]">
          拖拽文件到这里，或<span className="text-primary">点击选择</span>
        </span>
        {maxSize && <span className="text-xs text-muted">单个文件不超过 {size(maxSize)}</span>}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          take(e.target.files);
          e.target.value = '';
        }}
      />
      {error && (
        <p role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
      {value.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1.5">
          {value.map((f, i) => (
            <li key={`${f.name}${i}`} className="glass flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px]">
              <FileIcon className="size-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="text-xs text-muted tabular-nums">{size(f.size)}</span>
              <button
                type="button"
                aria-label={`移除 ${f.name}`}
                onClick={() => onValueChange(value.filter((_, j) => j !== i))}
                className="rounded p-0.5 text-muted hover:text-fg"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
