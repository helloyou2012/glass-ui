import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useSlider } from '../../lib/use-slider';

export interface SegmentedOption {
  value: string;
  label: ReactNode;
}
export interface SegmentedProps {
  options: SegmentedOption[];
  value: string;
  onValueChange: (value: string) => void;
  size?: 'sm' | 'md';
  className?: string;
  'aria-label'?: string;
}

/** 分段控件：用于模式、时间范围等互斥选项，选中块在选项间滑动 */
export function Segmented({
  options,
  value,
  onValueChange,
  size = 'md',
  className,
  'aria-label': ariaLabel,
}: SegmentedProps) {
  const { ref, indicator } = useSlider(value);
  return (
    <ToggleGroup
      aria-label={ariaLabel}
      value={[value]}
      onValueChange={(g) => g[0] && onValueChange(g[0] as string)}
      className={cn('glass segmented relative inline-flex gap-0.5 rounded-lg p-0.5', className)}
    >
      {indicator}
      {options.map((o) => (
        <Toggle
          key={o.value}
          ref={ref(o.value)}
          value={o.value}
          className={cn(
            'focus-ring relative rounded-md font-medium transition-colors',
            size === 'sm' ? 'h-[calc(var(--control-sm)-4px)] px-2.5 text-xs' : 'h-(--control-sm) px-3 text-[13px]',
            value === o.value ? 'text-fg' : 'text-muted hover:text-fg',
          )}
        >
          {o.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
