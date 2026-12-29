import { PanelLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn';
import { Badge } from './badge';

/* ───── 侧边导航 ───── */
export interface NavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
}
export interface NavGroup {
  title?: string;
  items: NavItem[];
}

export function SidebarNav({
  groups,
  active,
  onSelect,
}: {
  groups: NavGroup[];
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <nav className="flex flex-col gap-4 p-2">
      {groups.map((g, i) => (
        <div key={i}>
          {g.title && <div className="mb-1 px-2 text-xs text-muted">{g.title}</div>}
          {g.items.map((it) => (
            <button
              type="button"
              key={it.id}
              onClick={() => onSelect(it.id)}
              aria-current={it.id === active ? 'page' : undefined}
              className={cn(
                'focus-ring flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] transition-[background-color,color] [&>svg]:size-4',
                it.id === active ? 'bg-active font-medium' : 'text-muted hover:bg-hover hover:text-fg',
              )}
            >
              {it.icon}
              <span className="min-w-0 flex-1 truncate text-left whitespace-nowrap">{it.label}</span>
              {it.badge !== undefined && <Badge className="h-4 px-1.5 text-[10px]">{it.badge}</Badge>}
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}

/* ───── 应用外壳：可折叠侧边栏 + 顶栏 + 内容区；窄屏下侧边栏变为抽屉 ───── */
export interface AppShellProps {
  sidebar: ReactNode;
  /** 顶栏内容，折叠按钮已内置在最左侧 */
  header?: ReactNode;
  children: ReactNode;
  defaultCollapsed?: boolean;
  /** 受控：侧边栏是否展开（窄屏下为抽屉是否打开） */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  sidebarWidth?: number;
  /** 页面级滚动：内容随窗口滚动而不是在内部滚动，侧栏与顶栏吸附，保留浏览器滚动阻尼 */
  pageScroll?: boolean;
  className?: string;
  mainClassName?: string;
  /** 这个值变化时，内容区滚动回顶部（如路由 id） */
  scrollResetKey?: string;
}

function useIsNarrow() {
  const q = '(max-width: 767px)';
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

export function AppShell({
  sidebar,
  header,
  children,
  defaultCollapsed = false,
  open: o,
  onOpenChange,
  sidebarWidth = 208,
  pageScroll = false,
  className,
  mainClassName,
  scrollResetKey,
}: AppShellProps) {
  const narrow = useIsNarrow();
  const [inner, setInner] = useState(() => !defaultCollapsed && !matchMedia('(max-width: 767px)').matches);
  const open = o ?? inner;
  const setOpen = (v: boolean) => {
    setInner(v);
    onOpenChange?.(v);
  };
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    if (scrollResetKey === undefined) return;
    if (pageScroll) window.scrollTo({ top: 0 });
    else main.current?.scrollTo({ top: 0 });
  }, [scrollResetKey, pageScroll]);

  return (
    <div className={cn('relative flex', !pageScroll && 'glass overflow-hidden rounded-xl', className)}>
      {narrow ? (
        <AnimatePresence>
          {open && (
            <>
              <motion.div
                className={cn('inset-0 z-30 bg-[#0a1424]/35 backdrop-blur-[3px]', pageScroll ? 'fixed' : 'absolute')}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              />
              <motion.aside
                className={cn(
                  'surface inset-y-0 left-0 z-40 overflow-y-auto rounded-r-2xl',
                  pageScroll ? 'fixed' : 'absolute',
                )}
                style={{ width: Math.min(sidebarWidth + 40, 300) }}
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 420, damping: 40 }}
              >
                {sidebar}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      ) : pageScroll ? (
        <>
          <motion.div
            aria-hidden
            animate={{ width: open ? sidebarWidth : 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 40 }}
            className="shrink-0"
          />
          <AnimatePresence initial={false}>
            {open && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: sidebarWidth, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 40 }}
                className="fixed left-0 top-0 z-30 h-dvh shrink-0 overflow-hidden border-r border-line"
              >
                <div className="h-full overflow-y-auto" style={{ width: sidebarWidth }}>
                  {sidebar}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </>
      ) : (
        <AnimatePresence initial={false}>
          {open && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: sidebarWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 40 }}
              className="shrink-0 overflow-hidden border-r border-line"
            >
              <div className="h-full overflow-y-auto" style={{ width: sidebarWidth }}>
                {sidebar}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {pageScroll && <div aria-hidden className="h-11 shrink-0" />}
        <header
          className={cn(
            'flex h-11 shrink-0 items-center gap-2 border-b border-line px-3',
            pageScroll && 'fixed right-0 top-0 z-20 bg-bg/85 backdrop-blur-md',
          )}
          style={pageScroll ? { left: !narrow && open ? sidebarWidth : 0 } : undefined}
        >
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? '收起侧边栏' : '展开侧边栏'}
            aria-expanded={open}
            className="focus-ring rounded-md p-1.5 text-muted hover:bg-hover hover:text-fg"
          >
            <PanelLeft className="size-4" />
          </button>
          {header}
        </header>
        <main ref={main} className={cn('min-h-0 flex-1 p-4', !pageScroll && 'overflow-y-auto', mainClassName)}>
          {children}
        </main>
      </div>
    </div>
  );
}
