import { Bell, FolderKanban, Home, Inbox, Users } from 'lucide-react';
import { useState } from 'react';
import { AppShell, Badge, Breadcrumb, Card, CardDescription, CardTitle, SidebarNav } from '../components/ui';
import { DocPage } from './DocPage';

const groups = [
  {
    items: [
      { id: 'home', label: '首页', icon: <Home /> },
      { id: 'inbox', label: '收件箱', icon: <Inbox />, badge: 3 },
    ],
  },
  {
    title: '工作区',
    items: [
      { id: 'projects', label: '项目', icon: <FolderKanban /> },
      { id: 'members', label: '成员', icon: <Users /> },
    ],
  },
];
const titles: Record<string, string> = { home: '首页', inbox: '收件箱', projects: '项目', members: '成员' };

function Demo() {
  const [active, setActive] = useState('home');
  return (
    <AppShell
      className="h-[360px] w-full"
      sidebar={
        <>
          <div className="px-4 pb-1 pt-3 text-[13px] font-semibold">Acme 工作区</div>
          <SidebarNav groups={groups} active={active} onSelect={setActive} />
        </>
      }
      header={
        <>
          <Breadcrumb items={[{ label: 'Acme' }, { label: titles[active] }]} />
          <Bell className="ml-auto size-4 text-muted" />
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardTitle>{titles[active]}</CardTitle>
          <CardDescription>点击左侧导航切换，点顶栏按钮可折叠侧边栏。</CardDescription>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>本周进度</CardTitle>
            <Badge tone="blue">On track</Badge>
          </div>
          <CardDescription>12 个问题已完成。</CardDescription>
        </Card>
      </div>
    </AppShell>
  );
}

export default function AppShellDoc() {
  return (
    <DocPage
      title="AppShell"
      description="应用外壳：可折叠侧边栏（弹簧动画）+ 顶栏 + 内容区。SidebarNav 提供分组导航。尺寸由外层 className 决定，可嵌入任意容器，也可设为整屏；`pageScroll` 让内容随整个页面滚动，侧栏与顶栏吸附。"
      demo={<Demo />}
      demoCode={`const groups = [
  {
    items: [
      { id: "home", label: "首页", icon: <Home /> },
      { id: "inbox", label: "收件箱", icon: <Inbox />, badge: 3 },
    ],
  },
  {
    title: "工作区",
    items: [
      { id: "projects", label: "项目", icon: <FolderKanban /> },
      { id: "members", label: "成员", icon: <Users /> },
    ],
  },
];
const titles: Record<string, string> = { home: "首页", inbox: "收件箱", projects: "项目", members: "成员" };

function Demo() {
  const [active, setActive] = useState("home");
  return (
    <AppShell
      className="h-[360px] w-full"
      sidebar={
        <>
          <div className="px-4 pb-1 pt-3 text-[13px] font-semibold">Acme 工作区</div>
          <SidebarNav groups={groups} active={active} onSelect={setActive} />
        </>
      }
      header={
        <>
          <Breadcrumb items={[{ label: "Acme" }, { label: titles[active] }]} />
          <Bell className="ml-auto size-4 text-muted" />
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardTitle>{titles[active]}</CardTitle>
          <CardDescription>点击左侧导航切换，点顶栏按钮可折叠侧边栏。</CardDescription>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>本周进度</CardTitle>
            <Badge tone="blue">On track</Badge>
          </div>
          <CardDescription>12 个问题已完成。</CardDescription>
        </Card>
      </div>
    </AppShell>
  );
}`}
      code={`<AppShell
  className="h-dvh rounded-none"
  sidebar={<SidebarNav groups={groups} active={id} onSelect={setId} />}
  header={<Breadcrumb items={[{ label: "Acme" }, { label: "项目" }]} />}
>
  {页面内容}
</AppShell>`}
      props={[
        { name: 'sidebar', type: 'ReactNode', desc: '侧边栏内容，通常是 SidebarNav' },
        { name: 'header', type: 'ReactNode', desc: '顶栏内容，折叠按钮已内置' },
        { name: 'defaultCollapsed', type: 'boolean', def: 'false', desc: '初始是否折叠' },
        { name: 'sidebarWidth', type: 'number', def: '208', desc: '侧边栏宽度（px）' },
        {
          name: 'pageScroll',
          type: 'boolean',
          def: 'false',
          desc: '页面级滚动：内容区随页面滚动，侧栏与顶栏固定，阻尼时不移动',
        },
        { name: 'SidebarNav.groups', type: '{ title?; items: { id; label; icon?; badge? }[] }[]', desc: '导航分组' },
      ]}
    />
  );
}
