import { Star } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/cn';

export interface RatingProps {
  value: number;
  onValueChange?: (v: number) => void;
  max?: number;
  readOnly?: boolean;
  className?: string;
}

export function Rating({ value, onValueChange, max = 5, readOnly, className }: RatingProps) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div
      role="radiogroup"
      aria-label="评分"
      className={cn('inline-flex gap-0.5', className)}
      onMouseLeave={() => setHover(0)}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        // biome-ignore lint/a11y/useSemanticElements: 星级评分用 button 承载 role="radio"，可聚焦且支持键盘操作
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} 星`}
          disabled={readOnly}
          onMouseEnter={() => !readOnly && setHover(n)}
          onClick={() => onValueChange?.(value === n ? 0 : n)}
          className="focus-ring rounded p-0.5 disabled:cursor-default"
        >
          <Star
            className={cn('size-5 transition-colors', n <= shown ? 'fill-amber-400 text-amber-400' : 'text-muted/50')}
          />
        </button>
      ))}
    </div>
  );
}
