import { Slider as BaseSlider } from '@base-ui/react/slider';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

export type SliderProps = Omit<ComponentProps<typeof BaseSlider.Root>, 'render' | 'children'>;

export function Slider({ className, ...props }: SliderProps) {
  return (
    <BaseSlider.Root className={cn('w-full', className)} {...props}>
      <BaseSlider.Control className="flex h-5 w-full touch-none items-center">
        <BaseSlider.Track className="relative h-1.5 w-full rounded-full bg-fill">
          <BaseSlider.Indicator className="rounded-full bg-primary" />
          <BaseSlider.Thumb className="focus-ring size-4 rounded-full border-2 border-primary bg-white transition-transform active:scale-110" />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
