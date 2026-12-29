import { cn } from '../../lib/cn';

export interface TypingIndicatorProps {
  /** 屏幕阅读器与可见文字，空字符串只显示三个点 */
  label?: string;
  className?: string;
}

/** 等待模型响应时的三个跳动圆点 */
export function TypingIndicator({ label = 'AI 正在思考…', className }: TypingIndicatorProps) {
  return (
    <div role="status" className={cn('inline-flex items-center gap-2 text-[13px] text-muted', className)}>
      <span aria-hidden className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 animate-bounce rounded-full bg-current motion-reduce:animate-none"
            style={{ animationDelay: `${i * -0.15}s`, animationDuration: '0.9s' }}
          />
        ))}
      </span>
      {label}
    </div>
  );
}
