import { X } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';
import { cn } from '../../lib/cn';
import { invalidCls } from '../../lib/styles';

export interface TagInputProps {
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  max?: number;
  invalid?: boolean;
  id?: string;
  className?: string;
}

/** 标签输入：Enter 或逗号添加，Backspace 删除最后一个 */
export function TagInput({
  value,
  onValueChange,
  placeholder = '输入后回车',
  max,
  invalid,
  id,
  className,
}: TagInputProps) {
  const [text, setText] = useState('');
  const add = (raw: string) => {
    const t = raw.trim();
    if (t && !value.includes(t) && (!max || value.length < max)) onValueChange([...value, t]);
    setText('');
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(text);
    } else if (e.key === 'Backspace' && !text && value.length) onValueChange(value.slice(0, -1));
  };
  return (
    <div
      className={cn(
        'glass flex min-h-(--control-md) w-full flex-wrap items-center gap-1.5 rounded-lg px-2 py-1 focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40',
        invalid && invalidCls,
        className,
      )}
    >
      {value.map((t) => (
        <span key={t} className="flex h-6 items-center gap-1 rounded-md bg-active pl-2 pr-1 text-xs">
          {t}
          <button
            type="button"
            aria-label={`移除 ${t}`}
            onClick={() => onValueChange(value.filter((x) => x !== t))}
            className="rounded p-0.5 text-muted hover:text-fg"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKey}
        onBlur={() => add(text)}
        placeholder={value.length ? '' : placeholder}
        className="h-6 min-w-20 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted/70"
      />
    </div>
  );
}
