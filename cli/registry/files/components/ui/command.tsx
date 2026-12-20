import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { Kbd } from './kbd';

export interface CommandItem {
  id: string;
  label: string;
  icon?: ReactNode;
  group?: string;
  keywords?: string;
  shortcut?: string[];
  onSelect: () => void;
}
export interface CommandPaletteProps {
  items: CommandItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder?: string;
  /** 为 true 时监听 ⌘K / Ctrl+K 切换面板 */
  hotkey?: boolean;
}

/** 命令面板：模糊搜索 + 键盘导航（↑↓ 选择，Enter 执行，Esc 关闭） */
export function CommandPalette({ items, open, onOpenChange, placeholder = '搜索命令…', hotkey }: CommandPaletteProps) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hotkey) return;
    const on = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [hotkey, open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQ('');
      setIdx(0);
    }
  }, [open]);
  useEffect(() => {
    if (idx < 0) return;
    list.current?.querySelector('[data-active=true]')?.scrollIntoView({ block: 'nearest' });
  }, [idx]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? items.filter((i) => `${i.label} ${i.keywords ?? ''}`.toLowerCase().includes(s)) : items;
  }, [items, q]);

  const run = (it?: CommandItem) => {
    if (!it) return;
    onOpenChange(false);
    it.onSelect();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIdx((i) => (i + 1) % Math.max(filtered.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIdx((i) => (i - 1 + filtered.length) % Math.max(filtered.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(filtered[idx]);
    }
  };

  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <BaseDialog.Portal keepMounted>
            <BaseDialog.Backdrop
              render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
              className="fixed inset-0 z-40 bg-[#0a1424]/35 backdrop-blur-[3px]"
            />
            <BaseDialog.Popup
              aria-label="命令面板"
              render={
                <motion.div
                  style={{ x: '-50%' }}
                  initial={{ opacity: 0, scale: 0.97, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -4 }}
                  transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                />
              }
              className="surface fixed left-1/2 top-[14vh] z-50 w-[min(560px,calc(100vw-24px))] overflow-hidden rounded-2xl outline-none"
            >
              <div className="flex items-center gap-2.5 border-b border-line px-4">
                <Search className="size-4 text-muted" />
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setIdx(0);
                  }}
                  onKeyDown={onKey}
                  placeholder={placeholder}
                  className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70"
                />
                <Kbd>Esc</Kbd>
              </div>
              <div ref={list} role="listbox" className="max-h-[min(360px,50dvh)] overflow-y-auto p-1.5">
                {filtered.length === 0 && (
                  <div className="py-8 text-center text-[13px] text-muted">没有匹配“{q}”的结果</div>
                )}
                {filtered.map((it, i) => (
                  <div key={it.id}>
                    {it.group && it.group !== filtered[i - 1]?.group && (
                      <div className="px-2.5 pb-1 pt-2 text-xs text-muted">{it.group}</div>
                    )}
                    <button
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={i === idx}
                      data-active={i === idx}
                      onMouseMove={() => setIdx(i)}
                      onClick={() => run(it)}
                      className={cn(
                        'flex h-9 w-full cursor-default items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] [&>svg]:size-4 [&>svg]:text-muted',
                        i === idx && 'bg-active',
                      )}
                    >
                      {it.icon}
                      <span className="flex-1 truncate">{it.label}</span>
                      {it.shortcut && (
                        <span className="flex gap-1">
                          {it.shortcut.map((k) => (
                            <Kbd key={k}>{k}</Kbd>
                          ))}
                        </span>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </BaseDialog.Popup>
          </BaseDialog.Portal>
        )}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}
