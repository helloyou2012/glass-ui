import { FilePlus, Moon, Palette as PaletteIcon, Search, Settings, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, type CommandItem, CommandPalette, Kbd, useToast } from '../components/ui';
import { type Palette, useTheme } from '../lib/theme';
import { DocPage } from './DocPage';

function Demo() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { resolved, setTheme, palette, setPalette } = useTheme();
  const nextPalettes: Record<Palette, Palette> = {
    blue: 'cyan',
    cyan: 'violet',
    violet: 'green',
    green: 'orange',
    orange: 'pink',
    pink: 'slate',
    slate: 'blue',
  };
  const nextPalette = nextPalettes[palette];
  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: 'new',
        label: '新建问题',
        icon: <FilePlus />,
        group: '操作',
        shortcut: ['C'],
        onSelect: () => toast({ title: '已创建新问题', type: 'success' }),
      },
      {
        id: 'invite',
        label: '邀请成员',
        icon: <Users />,
        group: '操作',
        keywords: 'invite team',
        onSelect: () => toast({ title: '邀请链接已复制' }),
      },
      {
        id: 'search',
        label: '搜索工作区',
        icon: <Search />,
        group: '操作',
        shortcut: ['/'],
        onSelect: () => toast({ title: '打开搜索' }),
      },
      {
        id: 'theme',
        label: resolved === 'dark' ? '切换到浅色' : '切换到深色',
        icon: <Moon />,
        group: '偏好设置',
        keywords: 'theme dark light 外观',
        onSelect: () => setTheme(resolved === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'palette',
        label: '切换配色方案',
        icon: <PaletteIcon />,
        group: '偏好设置',
        keywords: 'palette theme color 配色 主题 雾蓝 青 紫 绿 橙 玫红 石墨',
        onSelect: () => setPalette(nextPalette),
      },
      {
        id: 'settings',
        label: '打开设置',
        icon: <Settings />,
        group: '偏好设置',
        shortcut: ['⌘', ','],
        onSelect: () => toast({ title: '打开设置' }),
      },
    ],
    [resolved, setTheme, nextPalette, setPalette, toast],
  );

  return (
    <>
      <Button variant="glass" onClick={() => setOpen(true)} icon={<Search className="size-3.5" />}>
        打开命令面板 <Kbd className="ml-1">⌘K</Kbd>
      </Button>
      <CommandPalette items={items} open={open} onOpenChange={setOpen} />
    </>
  );
}

export default function CommandDoc() {
  return (
    <DocPage
      title="Command"
      description="命令面板：搜索、↑↓ 选择、Enter 执行。设置 hotkey 后可用 ⌘K / Ctrl+K 唤起。本文档站的“搜索文档”用的就是它，现在就可以按 ⌘K 试试。"
      demo={<Demo />}
      demoCode={`function Demo() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { resolved, setTheme, palette, setPalette } = useTheme();
  const nextPalettes: Record<Palette, Palette> = {
    blue: 'cyan',
    cyan: 'violet',
    violet: 'green',
    green: 'orange',
    orange: 'pink',
    pink: 'slate',
    slate: 'blue',
  };
  const nextPalette = nextPalettes[palette];
  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: "new",
        label: "新建问题",
        icon: <FilePlus />,
        group: "操作",
        shortcut: ["C"],
        onSelect: () => toast({ title: "已创建新问题", type: "success" }),
      },
      {
        id: "invite",
        label: "邀请成员",
        icon: <Users />,
        group: "操作",
        keywords: "invite team",
        onSelect: () => toast({ title: "邀请链接已复制" }),
      },
      {
        id: "search",
        label: "搜索工作区",
        icon: <Search />,
        group: "操作",
        shortcut: ["/"],
        onSelect: () => toast({ title: "打开搜索" }),
      },
      {
        id: "theme",
        label: resolved === "dark" ? "切换到浅色" : "切换到深色",
        icon: <Moon />,
        group: "偏好设置",
        keywords: "theme dark light 外观",
        onSelect: () => setTheme(resolved === "dark" ? "light" : "dark"),
      },
      {
        id: "palette",
        label: "切换配色方案",
        icon: <Palette />,
        group: "偏好设置",
        keywords: "palette theme color 配色 主题 雾蓝 青 紫 绿 橙 玫红 石墨",
        onSelect: () => setPalette(nextPalette),
      },
      {
        id: "settings",
        label: "打开设置",
        icon: <Settings />,
        group: "偏好设置",
        shortcut: ["⌘", ","],
        onSelect: () => toast({ title: "打开设置" }),
      },
    ],
    [resolved, setTheme, nextPalette, setPalette, toast],
  );

  return (
    <>
      <Button variant="glass" onClick={() => setOpen(true)} icon={<Search className="size-3.5" />}>
        打开命令面板 <Kbd className="ml-1">⌘K</Kbd>
      </Button>
      <CommandPalette items={items} open={open} onOpenChange={setOpen} />
    </>
  );
}`}
      code={`const [open, setOpen] = useState(false);
const items: CommandItem[] = [
  { id: "new", label: "新建问题", icon: <FilePlus />, group: "操作", shortcut: ["C"], onSelect: createIssue },
];

<CommandPalette items={items} open={open} onOpenChange={setOpen} hotkey />`}
      props={[
        { name: 'items', type: 'CommandItem[]', desc: 'id / label / icon / group / keywords / shortcut / onSelect' },
        { name: 'open / onOpenChange', type: 'boolean / fn', desc: '受控开关' },
        { name: 'hotkey', type: 'boolean', def: 'false', desc: '监听 ⌘K / Ctrl+K' },
        { name: 'placeholder', type: 'string', def: '"搜索命令…"', desc: '输入框占位文案' },
      ]}
    />
  );
}
