import { Check, MessageCircleQuestion } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from './button';
import { Input } from './input';

export interface ClarifyOption {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  /** 显示“推荐”标记 */
  recommended?: boolean;
}

export interface ClarifyQuestion {
  id: string;
  question: ReactNode;
  options: ClarifyOption[];
  /** 多选，默认单选 */
  multiple?: boolean;
  /** 允许输入自定义回答 */
  allowCustom?: boolean;
  customPlaceholder?: string;
}

export interface ClarifyAnswer {
  selected: string[];
  custom?: string;
}

export type ClarifyPromptVariant = 'card' | 'minimal';

export interface ClarifyPromptProps {
  /** 标题，默认“需要你补充一些信息” */
  title?: ReactNode;
  description?: ReactNode;
  questions: ClarifyQuestion[];
  /** 提交所有问题的回答：questionId -> { selected, custom } */
  // biome-ignore lint/suspicious/noConfusingVoidType: 允许同步与异步回调
  onSubmit: (answers: Record<string, ClarifyAnswer>) => void | Promise<unknown>;
  // biome-ignore lint/suspicious/noConfusingVoidType: 允许同步与异步调用
  onSkip?: () => void | Promise<unknown>;
  onError?: (error: unknown) => void;
  submitLabel?: string;
  skipLabel?: string;
  disabled?: boolean;
  loading?: boolean;
  /** card：带玻璃背景与边框；minimal：无背景无边框 */
  variant?: ClarifyPromptVariant;
  className?: string;
}

interface DraftAnswer {
  selected: string[];
  custom: string;
}

/** AI 澄清问题卡片：单选 / 多选选项与自定义输入，一次性收集回答 */
export function ClarifyPrompt({
  title = '需要你补充一些信息',
  description,
  questions,
  onSubmit,
  onSkip,
  onError,
  submitLabel = '提交',
  skipLabel = '跳过',
  disabled = false,
  loading = false,
  variant = 'card',
  className,
}: ClarifyPromptProps) {
  const minimal = variant === 'minimal';
  const uid = useId();
  const [answers, setAnswers] = useState<Record<string, DraftAnswer>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, { selected: [], custom: '' }])),
  );
  const [busy, setBusy] = useState<'submit' | 'skip' | null>(null);

  const answerOf = (id: string): DraftAnswer => answers[id] ?? { selected: [], custom: '' };

  const toggle = (q: ClarifyQuestion, optionId: string) => {
    setAnswers((prev) => {
      const cur = prev[q.id] ?? { selected: [], custom: '' };
      const selected = q.multiple
        ? cur.selected.includes(optionId)
          ? cur.selected.filter((x) => x !== optionId)
          : [...cur.selected, optionId]
        : [optionId];
      return { ...prev, [q.id]: { ...cur, selected } };
    });
  };

  const setCustom = (id: string, custom: string) => {
    setAnswers((prev) => ({ ...prev, [id]: { ...(prev[id] ?? { selected: [], custom: '' }), custom } }));
  };

  const hasAnswer = questions.some((q) => {
    const a = answerOf(q.id);
    return a.selected.length > 0 || a.custom.trim().length > 0;
  });
  const locked = disabled || loading || busy !== null;

  const submit = async () => {
    if (locked || !hasAnswer) return;
    try {
      setBusy('submit');
      const payload: Record<string, ClarifyAnswer> = {};
      for (const q of questions) {
        const a = answerOf(q.id);
        const custom = a.custom.trim();
        payload[q.id] = { selected: a.selected, ...(custom ? { custom } : {}) };
      }
      await onSubmit(payload);
    } catch (error) {
      onError?.(error);
    } finally {
      setBusy(null);
    }
  };

  const skip = async () => {
    if (!onSkip || locked) return;
    try {
      setBusy('skip');
      await onSkip();
    } catch (error) {
      onError?.(error);
    } finally {
      setBusy(null);
    }
  };

  return (
    <fieldset
      aria-label={typeof title === 'string' ? title : '澄清问题'}
      className={cn(
        'm-0 min-w-0 border-0 p-0',
        minimal ? 'rounded-lg p-1' : 'glass rounded-xl p-3',
        disabled && 'opacity-60',
        className,
      )}
    >
      <div className="flex gap-2.5">
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
        >
          <MessageCircleQuestion className="size-4" />
        </span>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <div className="text-[13px] font-medium">{title}</div>
            {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
          </div>

          {questions.map((q) => {
            const a = answerOf(q.id);
            const labelId = `${uid}-${q.id}`;
            const questionText = typeof q.question === 'string' ? q.question : q.id;
            return (
              <fieldset key={q.id} aria-labelledby={labelId} className="m-0 min-w-0 space-y-1.5 border-0 p-0">
                <div id={labelId} className="flex items-baseline gap-1.5 text-xs font-medium text-fg">
                  <span>{q.question}</span>
                  {q.multiple && <span className="text-[11px] font-normal text-muted">可多选</span>}
                </div>
                {q.options.length > 0 && (
                  <div className="flex flex-col gap-1">
                    {q.options.map((o) => {
                      const selected = a.selected.includes(o.id);
                      return (
                        <button
                          key={o.id}
                          type="button"
                          aria-pressed={selected}
                          disabled={locked}
                          onClick={() => toggle(q, o.id)}
                          className={cn(
                            'focus-ring flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors disabled:opacity-60',
                            selected ? 'bg-active text-fg' : 'text-muted hover:bg-hover hover:text-fg',
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              'mt-0.5 flex size-4 shrink-0 items-center justify-center border transition-colors',
                              q.multiple ? 'rounded' : 'rounded-full',
                              selected ? 'border-primary bg-primary text-primary-fg' : 'border-line',
                            )}
                          >
                            {selected && <Check className="size-2.5" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 font-medium">
                              <span>{o.label}</span>
                              {o.recommended && (
                                <span className="rounded-full bg-primary/12 px-1.5 py-px text-[10px] font-medium text-primary">
                                  推荐
                                </span>
                              )}
                            </span>
                            {o.description && (
                              <span className="mt-0.5 block text-[11px] leading-snug text-muted">{o.description}</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {q.allowCustom && (
                  <Input
                    plain={minimal}
                    aria-label={`自定义回答：${questionText}`}
                    placeholder={q.customPlaceholder ?? '其他（请输入）'}
                    value={a.custom}
                    disabled={locked}
                    onChange={(e) => setCustom(q.id, e.target.value)}
                  />
                )}
              </fieldset>
            );
          })}

          <div className="flex items-center justify-end gap-2 pt-2">
            {onSkip && (
              <Button
                variant="ghost"
                size="sm"
                loading={busy === 'skip'}
                disabled={disabled || loading || busy === 'submit'}
                onClick={() => void skip()}
              >
                {skipLabel}
              </Button>
            )}
            <Button
              size="sm"
              loading={busy === 'submit' || loading}
              disabled={disabled || busy === 'skip' || !hasAnswer}
              onClick={() => void submit()}
            >
              {submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </fieldset>
  );
}
