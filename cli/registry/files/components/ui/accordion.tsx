import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
}
export interface AccordionProps {
  items: AccordionItem[];
  multiple?: boolean;
  defaultValue?: string[];
  className?: string;
}

export function Accordion({ items, multiple, defaultValue, className }: AccordionProps) {
  return (
    <BaseAccordion.Root
      multiple={multiple}
      defaultValue={defaultValue}
      className={cn('glass w-full divide-y divide-line rounded-xl', className)}
    >
      {items.map((it) => (
        <BaseAccordion.Item key={it.value} value={it.value}>
          <BaseAccordion.Header>
            <BaseAccordion.Trigger className="focus-ring group flex h-11 w-full items-center justify-between gap-3 px-4 text-left text-[13px] font-medium">
              {it.title}
              <ChevronDown className="size-4 shrink-0 text-muted transition-transform duration-200 group-data-[panel-open]:rotate-180" />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="h-[var(--accordion-panel-height)] overflow-hidden text-[13px] text-muted transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
            <div className="px-4 pb-4">{it.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
