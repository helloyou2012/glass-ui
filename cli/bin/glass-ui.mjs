#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const base = new URL('../registry/', import.meta.url).pathname;
const registry = JSON.parse(readFileSync(join(base, 'registry.json'), 'utf8'));
const args = process.argv.slice(2);
const cmd = args.shift();
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};
const dir = resolve(opt('dir', 'src'));
const names = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--dir');

const help = `glass-ui —— 把组件源码拷进你的项目

用法
  glass-ui list                         列出所有组件
  glass-ui init [--dir src]             写入样式令牌 glass.css 与基础 lib（cn、theme）
  glass-ui add <组件...> [--dir src]    添加组件及其依赖的组件、lib 文件
  glass-ui add --all                    添加全部组件
  glass-ui add-block <模板...>          添加页面模板及其依赖的组件

选项
  --dir <路径>     源码根目录，默认 ./src（组件会放在 <dir>/components/ui，lib 放在 <dir>/lib）
  --overwrite      覆盖已存在的文件（默认跳过）
  --install        自动执行 npm install 安装所需依赖
  --dry-run        只显示将要做的事，不写文件`;

const write = (rel, from = rel) => {
  const dest = join(dir, rel);
  if (existsSync(dest) && !flag('overwrite')) return 'skip';
  if (!flag('dry-run')) {
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, readFileSync(join(base, 'files', from)));
  }
  return 'write';
};

const resolveAll = (list, extra = { npm: [], lib: [] }) => {
  const comps = new Set(),
    libs = new Set(extra.lib),
    npm = new Set(extra.npm);
  const visit = (n) => {
    if (comps.has(n)) return;
    const c = registry.components[n];
    if (!c) {
      console.error(`找不到组件“${n}”。运行 glass-ui list 查看可用组件。`);
      process.exit(1);
    }
    comps.add(n);
    c.npm.forEach((p) => {
      npm.add(p);
    });
    c.lib.forEach((l) => {
      libs.add(l);
    });
    c.components.forEach(visit);
  };
  list.forEach(visit);
  const lib = (l) => {
    const e = registry.lib[l];
    if (!e) return;
    e.npm.forEach((p) => {
      npm.add(p);
    });
    e.lib.forEach((x) => {
      if (!libs.has(x)) {
        libs.add(x);
        lib(x);
      }
    });
  };
  [...libs].forEach(lib);
  return { comps: [...comps].sort(), libs: [...libs].sort(), npm: [...npm].sort() };
};

const report = (rels) =>
  rels.forEach((r) => {
    console.log(
      `  ${write(r) === 'skip' ? '跳过（已存在）' : flag('dry-run') ? '将写入      ' : '已写入      '} ${join(dir, r)}`,
    );
  });
const install = (npm) => {
  const all = ['@base-ui/react', ...npm].filter((v, i, a) => a.indexOf(v) === i);
  const specs = all.map((n) => `${n}@${registry.versions[n] ?? 'latest'}`);
  console.log(`\n需要的依赖：\n  npm install ${specs.join(' ')} tailwindcss @tailwindcss/vite`);
  if (flag('install') && !flag('dry-run')) spawnSync('npm', ['install', ...specs], { stdio: 'inherit' });
};

if (cmd === 'list') {
  for (const [n, c] of Object.entries(registry.components))
    console.log(n.padEnd(16), c.components.length ? `（依赖：${c.components.join(', ')}）` : '');
} else if (cmd === 'init') {
  const need = resolveAll([]);
  console.log('初始化：');
  report(['glass.css', 'lib/cn.ts', 'lib/theme.tsx', 'lib/customize.ts', 'lib/accent.ts', 'lib/styles.ts']);
  install(['clsx', 'tailwind-merge', ...need.npm]);
  console.log(`
接下来：
  1. 在你的全局样式里，保证先 @import "tailwindcss"，再 @import "./glass.css"
  2. index.html 的 <head> 里加入防闪烁脚本（见 README）
  3. 应用根部包上 <ThemeProvider>（Tooltip / Toast 需要时再加 Provider）`);
} else if (cmd === 'add') {
  const list = flag('all') ? Object.keys(registry.components) : names;
  if (!list.length) {
    console.error('请指定组件名，例如：glass-ui add button dialog');
    process.exit(1);
  }
  const r = resolveAll(list);
  console.log(
    `添加 ${r.comps.length} 个组件${r.comps.length > list.length ? `（含依赖：${r.comps.filter((c) => !list.includes(c)).join(', ')}）` : ''}：`,
  );
  report([...r.comps.map((c) => registry.components[c].file), ...r.libs]);
  if (!existsSync(join(dir, 'glass.css'))) console.log('  提示：还没有 glass.css，请先运行 glass-ui init 写入样式令牌');
  install(['clsx', 'tailwind-merge', ...r.npm]);
} else if (cmd === 'add-block') {
  const available = Object.keys(registry.blocks).join(', ');
  const bad = names.filter((n) => !registry.blocks[n]);
  if (!names.length || bad.length) {
    console.error(`${bad.length ? `找不到模板“${bad.join(', ')}”` : '请指定模板名'}。可选：${available}`);
    process.exit(1);
  }
  const blocks = names.map((n) => registry.blocks[n]);
  const r = resolveAll([...new Set(blocks.flatMap((b) => b.components))], {
    npm: blocks.flatMap((b) => b.npm),
    lib: blocks.flatMap((b) => b.lib),
  });
  console.log(`添加 ${names.length} 个页面模板，依赖 ${r.comps.length} 个组件：`);
  report([...blocks.flatMap((b) => b.files), ...r.comps.map((n) => registry.components[n].file), ...r.libs]);
  if (!existsSync(join(dir, 'glass.css'))) console.log('  提示：还没有 glass.css，请先运行 glass-ui init 写入样式令牌');
  install(['clsx', 'tailwind-merge', ...r.npm]);
} else console.log(help);
