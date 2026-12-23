import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { invalidCls, itemCls, popupCls } from '../../lib/styles';

export interface ComboboxOption {
  value: string;
  label: string;
}

interface Common {
  options: ComboboxOption[];
  placeholder?: string;
  emptyText?: string;
  invalid?: boolean;
  id?: string;
  className?: string;
}
export interface ComboboxProps extends Common {
  value?: string | null;
  onValueChange?: (value: string | null) => void;
}
export interface MultiComboboxProps extends Common {
  value?: string[];
  onValueChange?: (value: string[]) => void;
}

const fieldCls =
  'glass flex min-h-(--control-md) w-full items-center gap-1.5 rounded-lg px-2 text-[13px] focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/40';
const inputCls = 'h-7 min-w-16 flex-1 bg-transparent px-0.5 text-[13px] outline-none placeholder:text-muted/70';

function Popup({ emptyText }: Pick<Common, 'emptyText'>) {
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner sideOffset={6} className="z-50">
        <BaseCombobox.Popup className={cn(popupCls, 'max-h-64 min-w-[var(--anchor-width)] overflow-y-auto')}>
          <BaseCombobox.Empty className="px-2.5 py-3 text-center text-[13px] text-muted empty:hidden">
            {emptyText}
          </BaseCombobox.Empty>
          <BaseCombobox.List>
            {(o: ComboboxOption) => (
              <BaseCombobox.Item key={o.value} value={o} className={itemCls}>
                <span className="flex-1">{o.label}</span>
                <BaseCombobox.ItemIndicator>
                  <Check className="size-3.5 text-primary" />
                </BaseCombobox.ItemIndicator>
              </BaseCombobox.Item>
            )}
          </BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}

/** 可搜索的单选下拉 */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = '搜索或选择',
  emptyText = '没有匹配项',
  invalid,
  id,
  className,
}: ComboboxProps) {
  const selected = value === undefined ? undefined : (options.find((o) => o.value === value) ?? null);
  return (
    <BaseCombobox.Root
      items={options}
      value={selected}
      onValueChange={(o: ComboboxOption | null) => onValueChange?.(o?.value ?? null)}
    >
      <div className={cn(fieldCls, invalid && invalidCls, className)}>
        <BaseCombobox.Input
          id={id}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          className={inputCls}
        />
        <BaseCombobox.Clear aria-label="清除" className="rounded p-0.5 text-muted hover:text-fg">
          <X className="size-3.5" />
        </BaseCombobox.Clear>
        <BaseCombobox.Trigger aria-label="展开" className="rounded p-0.5 text-muted hover:text-fg">
          <ChevronsUpDown className="size-3.5" />
        </BaseCombobox.Trigger>
      </div>
      <Popup emptyText={emptyText} />
    </BaseCombobox.Root>
  );
}

/** 可搜索的多选下拉，已选项显示为可删除的标签 */
export function MultiCombobox({
  options,
  value,
  onValueChange,
  placeholder = '搜索并添加',
  emptyText = '没有匹配项',
  invalid,
  id,
  className,
}: MultiComboboxProps) {
  const selected = value === undefined ? undefined : options.filter((o) => value.includes(o.value));
  return (
    <BaseCombobox.Root
      multiple
      items={options}
      value={selected}
      onValueChange={(v: ComboboxOption[]) => onValueChange?.(v.map((o) => o.value))}
    >
      <BaseCombobox.Chips className={cn(fieldCls, 'flex-wrap py-1', invalid && invalidCls, className)}>
        <BaseCombobox.Value>
          {(sel: ComboboxOption[]) => (
            <>
              {sel.map((o) => (
                <BaseCombobox.Chip
                  key={o.value}
                  className="flex h-6 items-center gap-1 rounded-md bg-active pl-2 pr-1 text-xs text-fg"
                >
                  {o.label}
                  <BaseCombobox.ChipRemove
                    aria-label={`移除 ${o.label}`}
                    className="rounded p-0.5 text-muted hover:text-fg"
                  >
                    <X className="size-3" />
                  </BaseCombobox.ChipRemove>
                </BaseCombobox.Chip>
              ))}
              <BaseCombobox.Input
                id={id}
                placeholder={sel.length ? '' : placeholder}
                aria-invalid={invalid || undefined}
                className={inputCls}
              />
            </>
          )}
        </BaseCombobox.Value>
      </BaseCombobox.Chips>
      <Popup emptyText={emptyText} />
    </BaseCombobox.Root>
  );
}
