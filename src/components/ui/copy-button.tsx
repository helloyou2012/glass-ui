import { Check, Copy } from 'lucide-react';
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

async function write(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement('textarea');
    t.value = text;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    try {
      return document.execCommand('copy');
    } finally {
      t.remove();
    }
  }
}

export interface CopyButtonProps extends Omit<ComponentProps<'button'>, 'value' | 'onCopy'> {
  value: string;
  children?: ReactNode;
  label?: string;
  onCopy?: () => void;
  className?: string;
}

/** 复制按钮：成功后图标变为对勾 1.5 秒，并通过 aria-live 播报“已复制” */
export function CopyButton({ value, children, label = '复制', onCopy, className, onClick, ...rest }: CopyButtonProps) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const click = async () => {
    if (await write(value)) {
      setDone(true);
      onCopy?.();
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 1500);
    }
  };
  return (
    <button
      type="button"
      aria-label={children ? undefined : label}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        void click();
      }}
      className={cn(
        'focus-ring inline-flex items-center justify-center gap-1.5 rounded-md text-[13px] text-muted transition-colors hover:bg-hover hover:text-fg',
        children ? 'h-(--control-sm) px-1.5' : 'size-(--control-sm) shrink-0',
        className,
      )}
    >
      {done ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
      {children}
      <span className="sr-only" aria-live="polite">
        {done ? '已复制' : ''}
      </span>
    </button>
  );
}
