import { Search, Sparkles } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { AppShell, Breadcrumb, CommandPalette, Kbd, SidebarNav, ThemeToggle } from './components/ui';
import { docs } from './docs';
import Landing from './landing';

const routeId = (pathname: string) => pathname.replace(/^\/+|\/+$/g, '') || 'home';

/** 文档站本身就用 AppShell + SidebarNav + CommandPalette 搭建 */
export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const id = routeId(location.pathname);
  const [side, setSide] = useState<boolean | undefined>(undefined);
  const [cmd, setCmd] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: 路径变化时回到顶部并收起移动端抽屉
  useEffect(() => {
    window.scrollTo(0, 0);
    if (matchMedia('(max-width: 767px)').matches) setSide(false);
  }, [location.pathname]);

  const isHome = id === 'home';
  const known = docs.find((d) => d.id === id);
  const current = known ?? docs[0];
  const groups = [...new Set(docs.map((d) => d.group))].map((g) => ({
    title: g,
    items: docs.filter((d) => d.group === g).map((d) => ({ id: d.id, label: d.title })),
  }));
  const cmdItems = docs.map((d) => ({
    id: d.id,
    label: d.title,
    group: d.group,
    onSelect: () => {
      navigate(`/${d.id}`);
    },
  }));

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0">
        <Link to="/" className="focus-ring flex h-11 items-center gap-2 px-4 font-semibold tracking-tight">
          <span className="flex size-6 items-center justify-center rounded-md bg-solid text-primary-fg">
            <Sparkles className="size-3.5" />
          </span>
          Glass UI
        </Link>
        <button
          type="button"
          onClick={() => setCmd(true)}
          className="focus-ring glass mx-2 mb-1 flex h-8 w-[calc(100%-1rem)] items-center gap-2 rounded-lg px-2.5 text-[13px] text-muted hover:text-fg"
        >
          <Search className="size-3.5" />
          搜索文档<Kbd className="ml-auto">⌘K</Kbd>
        </button>
      </div>
      <div className="my-2 min-h-0 flex-1 overflow-y-auto">
        <SidebarNav
          groups={groups}
          active={current.id}
          onSelect={(i) => {
            navigate(`/${i}`);
          }}
        />
      </div>
      <div className="shrink-0 border-t border-line p-3">
        <ThemeToggle />
      </div>
    </div>
  );

  if (!isHome && !known) return <Navigate to="/" replace />;

  return (
    <>
      {isHome ? (
        <Landing onSearch={() => setCmd(true)} />
      ) : (
        <AppShell
          className="min-h-dvh rounded-none border-0 bg-transparent"
          pageScroll
          sidebarWidth={256}
          sidebar={sidebar}
          open={side}
          onOpenChange={setSide}
          header={
            <>
              <Breadcrumb
                items={[{ label: 'Glass UI', href: '/' }, { label: current.group }, { label: current.title }]}
              />
              <button
                type="button"
                onClick={() => setCmd(true)}
                aria-label="搜索"
                className="focus-ring ml-auto rounded-md p-1.5 text-muted hover:bg-glass hover:text-fg md:hidden"
              >
                <Search className="size-4" />
              </button>
            </>
          }
          mainClassName="px-5 py-8 md:px-12 md:py-12"
          scrollResetKey={current.id}
        >
          <Suspense fallback={null}>
            <current.Page key={current.id} />
          </Suspense>
        </AppShell>
      )}
      <CommandPalette items={cmdItems} open={cmd} onOpenChange={setCmd} hotkey placeholder="搜索组件与文档…" />
    </>
  );
}
