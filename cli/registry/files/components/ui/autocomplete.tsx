import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete';
import { cn } from '../../lib/cn';
import { itemCls, popupCls } from '../../lib/styles';

export interface AutocompleteProps {
  /** 候选项；输入时按包含匹配过滤 */
  items: string[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  invalid?: boolean;
  id?: string;
  className?: string;
}

/** 自动补全：输入框里可以是任意文字，候选项只是建议（需要“必须从列表里选”时用 Combobox） */
export function Autocomplete({
  items,
  value,
  onValueChange,
  placeholder,
  emptyText = '没有匹配的建议',
  invalid,
  id,
  className,
}: AutocompleteProps) {
  return (
    <BaseAutocomplete.Root items={items} value={value} onValueChange={(v) => onValueChange?.(v)}>
      <div
        className={cn(
          'glass flex h-(--control-md) items-center rounded-lg px-2.5 focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40',
          invalid && 'border-danger/60 ring-1 ring-danger/30',
          className,
        )}
      >
        <BaseAutocomplete.Input
          id={id}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted/70"
        />
      </div>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner sideOffset={6} className="z-50">
          <BaseAutocomplete.Popup className={cn(popupCls, 'max-h-64 min-w-[var(--anchor-width)] overflow-y-auto')}>
            <BaseAutocomplete.Empty className="px-2.5 py-3 text-center text-[13px] text-muted empty:hidden">
              {emptyText}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List>
              {(item: string) => (
                <BaseAutocomplete.Item key={item} value={item} className={itemCls}>
                  {item}
                </BaseAutocomplete.Item>
              )}
            </BaseAutocomplete.List>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </BaseAutocomplete.Root>
  );
}
