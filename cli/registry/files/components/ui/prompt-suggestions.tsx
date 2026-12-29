import { Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface PromptSuggestion {
  id: string;
  label: string;
  /** 点击后填入输入框的完整提示词，缺省时用 label */
  prompt?: string;
  description?: string;
  icon?: ReactNode;
}

export interface PromptSuggestionsProps {
  suggestions: PromptSuggestion[];
  onSelect: (suggestion: PromptSuggestion) => void;
  title?: ReactNode;
  className?: string;
}

/** 空对话时的提示词建议卡片 */
export function PromptSuggestions({ suggestions, onSelect, title, className }: PromptSuggestionsProps) {
  return (
    <div className={cn('w-full', className)}>
      {title && <div className="mb-2 text-xs font-medium text-muted">{title}</div>}
      <div className="grid gap-2 sm:grid-cols-2">
        {suggestions.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(s)}
            className="glass focus-ring flex items-start gap-2.5 rounded-xl p-3 text-left transition-colors hover:bg-hover"
          >
            <span className="glass flex size-8 shrink-0 items-center justify-center rounded-lg text-primary [&>svg]:size-4">
              {s.icon ?? <Sparkles />}
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-medium">{s.label}</span>
              {s.description && <span className="mt-0.5 block text-xs text-muted">{s.description}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
