import { Bot, RefreshCw, Share2, ThumbsDown, ThumbsUp, Volume2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { CopyButton } from './copy-button';
import { Markdown } from './markdown';
import { TypingIndicator } from './typing-indicator';

export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessageItem {
  id: string;
  role: ChatRole;
  /** Markdown 文本 */
  content: string;
  createdAt?: ReactNode;
  /** 正在流式输出：显示闪烁光标；内容为空时显示 TypingIndicator */
  streaming?: boolean;
  /** 已发送、等待首个 token：显示 TypingIndicator */
  pending?: boolean;
  error?: ReactNode;
  /** 当前反馈状态，用于高亮“有帮助 / 没帮助”按钮 */
  feedback?: 'up' | 'down';
  /** 替换本条消息默认的操作区（复制 / 重新生成 / 反馈 / 分享 / 朗读） */
  actions?: ReactNode;
}

export interface MessageListProps {
  items: ChatMessageItem[];
  onRegenerate?: (item: ChatMessageItem) => void;
  onFeedback?: (item: ChatMessageItem, value: 'up' | 'down') => void;
  onShare?: (item: ChatMessageItem) => void;
  onSpeak?: (item: ChatMessageItem) => void;
  /** 自定义渲染正文，默认用 Markdown */
  renderContent?: (item: ChatMessageItem) => ReactNode;
  className?: string;
  'aria-label'?: string;
}

const roleLabel = { user: '你', assistant: '助手', system: '系统' } as const;

const actionBtnCls =
  'focus-ring flex size-(--control-sm) shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-40 [&>svg]:size-3.5';
const activeActionCls = 'bg-active text-primary hover:bg-active hover:text-primary';

/** 对话消息列表：用户气泡、助手 Markdown、系统提示，支持流式输出与消息操作 */
export function MessageList({
  items,
  onRegenerate,
  onFeedback,
  onShare,
  onSpeak,
  renderContent,
  className,
  'aria-label': ariaLabel = '对话消息',
}: MessageListProps) {
  const body = (item: ChatMessageItem, streamingCls: boolean) =>
    renderContent ? (
      renderContent(item)
    ) : (
      <Markdown className={cn(streamingCls && 'gl-streaming')}>{item.content}</Markdown>
    );

  return (
    <div role="log" aria-live="polite" aria-label={ariaLabel} className={cn('flex flex-col gap-4', className)}>
      {items.map((item) => {
        // 有自定义正文时（如思考过程 / 工具调用）内容为空也不切换到 TypingIndicator，避免卸载内部折叠状态
        const waiting = item.pending || (item.streaming && !item.content && !renderContent);

        if (item.role === 'system') {
          return (
            <div key={item.id} className="text-center text-xs text-muted">
              {item.content}
            </div>
          );
        }

        if (item.role === 'user') {
          return (
            <div key={item.id} className="flex flex-col items-end gap-1">
              <div className="glass-strong max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 text-sm">
                {renderContent ? renderContent(item) : <Markdown>{item.content}</Markdown>}
              </div>
              {item.createdAt && <span className="px-1 text-[11px] text-muted">{item.createdAt}</span>}
            </div>
          );
        }

        return (
          <article key={item.id} aria-label={roleLabel[item.role]} className="flex gap-3">
            <span
              aria-hidden
              className="glass flex size-7 shrink-0 items-center justify-center rounded-full text-primary"
            >
              <Bot className="size-4" />
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-muted">
                <span className="font-medium text-fg">{roleLabel[item.role]}</span>
                {item.createdAt}
              </div>
              {waiting ? (
                <TypingIndicator label="正在思考…" className="py-0.5" />
              ) : (
                <div className="text-sm">{body(item, !!item.streaming)}</div>
              )}
              {item.error && (
                <div role="alert" className="text-[13px] text-danger">
                  {item.error}
                </div>
              )}
              {item.actions
                ? !waiting && <div className="flex items-center gap-0.5">{item.actions}</div>
                : !waiting &&
                  !item.streaming &&
                  (item.content || onRegenerate || onFeedback || onShare || onSpeak) && (
                    <div className="flex items-center gap-0.5">
                      {item.content && <CopyButton value={item.content} label="复制消息" />}
                      {onRegenerate && (
                        <button
                          type="button"
                          aria-label="重新生成"
                          className={actionBtnCls}
                          onClick={() => onRegenerate(item)}
                        >
                          <RefreshCw />
                        </button>
                      )}
                      {onFeedback && (
                        <>
                          <button
                            type="button"
                            aria-label="有帮助"
                            aria-pressed={item.feedback === 'up'}
                            className={cn(actionBtnCls, item.feedback === 'up' && activeActionCls)}
                            onClick={() => onFeedback(item, 'up')}
                          >
                            <ThumbsUp />
                          </button>
                          <button
                            type="button"
                            aria-label="没帮助"
                            aria-pressed={item.feedback === 'down'}
                            className={cn(actionBtnCls, item.feedback === 'down' && activeActionCls)}
                            onClick={() => onFeedback(item, 'down')}
                          >
                            <ThumbsDown />
                          </button>
                        </>
                      )}
                      {item.content && onShare && (
                        <button type="button" aria-label="分享" className={actionBtnCls} onClick={() => onShare(item)}>
                          <Share2 />
                        </button>
                      )}
                      {item.content && onSpeak && (
                        <button type="button" aria-label="朗读" className={actionBtnCls} onClick={() => onSpeak(item)}>
                          <Volume2 />
                        </button>
                      )}
                    </div>
                  )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
