import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { type ReactNode, useState } from 'react';
import { cn } from '../../lib/cn';
import { useSlider } from '../../lib/use-slider';

export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
}
export interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  className?: string;
}

export function Tabs({ items, defaultValue, className }: TabsProps) {
  const [value, setValue] = useState(defaultValue ?? items[0]?.value);
  const { ref, indicator } = useSlider(value);
  return (
    <BaseTabs.Root value={value} onValueChange={(v) => setValue(v as string)} className={className}>
      <BaseTabs.List className="glass relative inline-flex gap-0.5 rounded-lg p-0.5">
        {indicator}
        {items.map((it) => (
          <BaseTabs.Tab
            key={it.value}
            ref={ref(it.value)}
            value={it.value}
            className={cn(
              'focus-ring relative h-(--control-sm) rounded-md px-3 text-[13px] font-medium transition-colors',
              value === it.value ? 'text-fg' : 'text-muted hover:text-fg',
            )}
          >
            {it.label}
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
      {items.map((it) => (
        <BaseTabs.Panel key={it.value} value={it.value} className="mt-3 text-[13px] text-muted outline-none">
          {it.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  );
}
