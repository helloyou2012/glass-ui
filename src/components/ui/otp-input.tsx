import { type ClipboardEvent, type KeyboardEvent, useRef } from 'react';
import { cn } from '../../lib/cn';
import { invalidCls } from '../../lib/styles';

export interface OtpInputProps {
  length?: number;
  value: string;
  onValueChange: (value: string) => void;
  onComplete?: (value: string) => void;
  invalid?: boolean;
  className?: string;
}

/** 验证码输入：自动跳格、Backspace 回退、支持粘贴整串 */
export function OtpInput({ length = 6, value, onValueChange, onComplete, invalid, className }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length }, (_, i) => value[i] ?? '');

  const commit = (next: string) => {
    onValueChange(next);
    if (next.length === length) onComplete?.(next);
  };
  const set = (i: number, c: string) => {
    const a = [...chars];
    a[i] = c;
    return a.join('').slice(0, length);
  };

  const onChange = (i: number, raw: string) => {
    const d = raw.replace(/\D/g, '');
    if (!d) return;
    commit(d.length > 1 ? (value.slice(0, i) + d).slice(0, length) : set(i, d));
    refs.current[Math.min(i + d.length, length - 1)]?.focus();
  };
  const onKey = (i: number, e: KeyboardEvent) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (chars[i]) onValueChange(set(i, '').replace(/\s+$/, ''));
      else {
        refs.current[i - 1]?.focus();
        onValueChange(value.slice(0, Math.max(i - 1, 0)));
      }
    } else if (e.key === 'ArrowLeft') refs.current[i - 1]?.focus();
    else if (e.key === 'ArrowRight') refs.current[i + 1]?.focus();
  };
  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const d = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (d) {
      commit(d);
      refs.current[Math.min(d.length, length - 1)]?.focus();
    }
  };

  return (
    <fieldset className={cn('inline-flex gap-2', className)} aria-label="验证码">
      {chars.map((c, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={c}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`第 ${i + 1} 位`}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(i, e.target.value)}
          onKeyDown={(e) => onKey(i, e)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            'glass size-10 rounded-lg text-center text-base tabular-nums outline-none focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40',
            invalid && invalidCls,
          )}
        />
      ))}
    </fieldset>
  );
}
