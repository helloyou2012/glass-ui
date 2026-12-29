import { Select as BaseSelect } from '@base-ui/react/select';
import { Check, ChevronsUpDown, Sparkles } from 'lucide-react';
import { cn } from '../../lib/cn';
import { itemCls, popupCls } from '../../lib/styles';
import { Badge } from './badge';

export interface ModelOption {
  value: string;
  label: string;
  provider?: string;
  description?: string;
  /** 如“快速”“推理”等标签 */
  badge?: string;
  disabled?: boolean;
}

export interface ModelSelectorProps {
  models: ModelOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  className?: string;
}

/** AI 模型选择器：显示模型名称、提供方与说明 */
export function ModelSelector({
  models,
  value,
  defaultValue,
  onValueChange,
  placeholder = '选择模型',
  disabled,
  id,
  'aria-label': ariaLabel = '选择模型',
  className,
}: ModelSelectorProps) {
  return (
    <BaseSelect.Root
      items={models}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v as string | null)}
      disabled={disabled}
    >
      <BaseSelect.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          'glass focus-ring flex h-(--control-md) items-center gap-2 rounded-lg px-2.5 text-[13px] data-[disabled]:opacity-50',
          className,
        )}
      >
        <Sparkles aria-hidden className="size-3.5 shrink-0 text-primary" />
        <BaseSelect.Value className="min-w-0 flex-1 truncate text-left">
          {(v: string | null) => {
            const m = models.find((x) => x.value === v);
            if (!m) return <span className="text-muted">{placeholder}</span>;
            return (
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate font-medium">{m.label}</span>
                {m.provider && <span className="truncate text-xs text-muted">{m.provider}</span>}
                {m.badge && <Badge tone="blue">{m.badge}</Badge>}
              </span>
            );
          }}
        </BaseSelect.Value>
        <ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-muted" />
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50">
          <BaseSelect.Popup className={cn(popupCls, 'w-72 max-w-[var(--available-width)]')}>
            <BaseSelect.List>
              {models.map((m) => (
                <BaseSelect.Item
                  key={m.value}
                  value={m.value}
                  disabled={m.disabled}
                  className={cn(itemCls, 'h-auto py-1.5')}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <BaseSelect.ItemText className="truncate font-medium">{m.label}</BaseSelect.ItemText>
                      {m.badge && <Badge tone="blue">{m.badge}</Badge>}
                    </div>
                    {(m.provider || m.description) && (
                      <div className="mt-0.5 truncate text-xs text-muted">
                        {[m.provider, m.description].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                  <BaseSelect.ItemIndicator className="shrink-0">
                    <Check className="size-3.5 text-primary" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
            {models.length === 0 && <div className="px-2 py-4 text-center text-xs text-muted">暂无可用模型</div>}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
