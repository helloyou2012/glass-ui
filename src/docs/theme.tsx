import { Segmented, ThemeToggle } from '../components/ui';
import { type Accent, useTheme } from '../lib/theme';
import { Customizer } from './Customizer';
import { DocPage } from './DocPage';

const tokens = [
  ['bg', '页面背景'],
  ['fg', '主文字'],
  ['muted', '次要文字'],
  ['primary', '主色（文字、图标、描边）'],
  ['solid', '实心填充（按钮底色，保证白字对比度）'],
  ['primary-hi', '主色高亮'],
  ['danger', '危险'],
  ['success', '成功'],
  ['warning', '警告'],
  ['glass', '毛玻璃填充'],
  ['glass-strong', '强毛玻璃 / 选中块'],
  ['hover', '悬停背景'],
  ['active', '选中 / 激活背景'],
  ['fill', '浅色填充（行内代码、轨道等）'],
  ['surface', '不透明浮层'],
  ['line', '发丝边框'],
];
function Demo() {
  const { accent, setAccent: setPreset, setCustom } = useTheme();
  // 预设主色与自定义主色互斥，否则内联变量会一直盖住预设
  const setAccent = (a: Accent) => {
    setCustom({ accent: null });
    setPreset(a);
  };
  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span>外观与配色</span>
        <ThemeToggle />
        <span>选择会保存在本地，并同步到其他标签页</span>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span>试试换主色（全局生效，覆盖当前配色的主色）</span>
        <Segmented
          size="sm"
          value={accent}
          onValueChange={(v) => setAccent(v as Accent)}
          options={[
            { value: 'default', label: '默认' },
            { value: 'blue', label: '蓝' },
            { value: 'cyan', label: '青' },
            { value: 'violet', label: '紫' },
            { value: 'green', label: '绿' },
          ]}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tokens.map(([k, d]) => (
          <div key={k} className="flex items-center gap-2.5">
            <i className="size-8 shrink-0 rounded-lg border border-line" style={{ background: `var(--${k})` }} />
            <div className="min-w-0 text-xs">
              <div className="truncate font-mono">--{k}</div>
              <div className="truncate text-muted">{d}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ThemeDoc() {
  return (
    <>
      <DocPage
        title="主题与定制"
        description="所有颜色都是 src/styles.css 里的 CSS 变量：外观用 .dark 控制浅色 / 深色，配色用 html 上的 data-theme 在雾蓝（blue，默认）与石墨（graphite）之间切换，主色用 data-accent 全局覆盖（默认 / 蓝 / 青 / 紫 / 绿）。组件不写死颜色，只引用这些变量，所以改变量或换主题就能换整套外观。"
        demo={<Demo />}
        demoCode={`const tokens = [
  ["bg", "页面背景"],
  ["fg", "主文字"],
  ["muted", "次要文字"],
  ["primary", "主色（文字、图标、描边）"],
  ["solid", "实心填充（按钮底色，保证白字对比度）"],
  ["primary-hi", "主色高亮"],
  ["danger", "危险"],
  ["success", "成功"],
  ["warning", "警告"],
  ["glass", "毛玻璃填充"],
  ["glass-strong", "强毛玻璃 / 选中块"],
  ["hover", "悬停背景"],
  ["active", "选中 / 激活背景"],
  ["fill", "浅色填充（行内代码、轨道等）"],
  ["surface", "不透明浮层"],
  ["line", "发丝边框"],
];

function Demo() {
  const { accent, setAccent } = useTheme();
  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span>外观与配色</span>
        <ThemeToggle />
        <span>选择会保存在本地，并同步到其他标签页</span>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span>试试换主色（全局生效，覆盖当前配色的主色）</span>
        <Segmented
          size="sm"
          value={accent}
          onValueChange={(v) => setAccent(v as Accent)}
          options={[
            { value: "default", label: "默认" },
            { value: "blue", label: "蓝" },
            { value: "cyan", label: "青" },
            { value: "violet", label: "紫" },
            { value: "green", label: "绿" },
          ]}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tokens.map(([k, d]) => (
          <div key={k} className="flex items-center gap-2.5">
            <i className="size-8 shrink-0 rounded-lg border border-line" style={{ background: \`var(--\${k})\` }} />
            <div className="min-w-0 text-xs">
              <div className="truncate font-mono">--{k}</div>
              <div className="truncate text-muted">{d}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

<Demo />`}
        code={`/* 配色主题：<html data-theme="blue"> 雾蓝（默认） / <html data-theme="graphite"> 石墨 */
html[data-theme="graphite"] {
  --bg: #f5f5f5; --fg: #171717; --primary: #171717;
  --glass: rgba(255, 255, 255, 0.72); --line: rgba(0, 0, 0, 0.08);
}
html[data-theme="graphite"].dark {
  --bg: #070707; --fg: #f4f4f5; --primary: #f4f4f5;
  --glass: rgba(255, 255, 255, 0.06); --line: rgba(255, 255, 255, 0.08);
}

/* 主色覆盖：<html data-accent="default|blue|cyan|violet|green">，对两套配色全局生效 */
html[data-accent="cyan"] {
  --primary: #0a8fb3; --primary-hi: #2cc4e8; --primary-fg: #fff; --solid: #0a8fb3;
}
html[data-accent="cyan"].dark {
  --primary: #2cc4e8; --primary-hi: #7fdcf2; --primary-fg: #fff; --solid: #0a8fb3;
}

/* 外观、配色、主色分别持久化到 localStorage
   glass-theme:   "light" | "dark" | "system"
   glass-palette: "blue" | "graphite"
   glass-accent:  "default" | "blue" | "cyan" | "violet" | "green" */

/* 工具类 */
.glass          半透明毛玻璃，用于平铺的卡片、输入框
.glass-strong   更实的玻璃，用于选中块（Tabs / Segmented）
.surface        不透明，用于浮在内容上的弹层（Select / Menu / Dialog / Toast）
.focus-ring     键盘焦点轮廓

/* Tailwind 里直接使用 */
<div className="bg-primary text-primary-fg border-line text-muted" />`}
        props={[
          { name: '--bg / --bg-glow-*', type: 'color', desc: '页面底色与两团柔光，毛玻璃的“背后内容”来自这里' },
          { name: '--glass / --glass-strong', type: 'rgba', desc: '半透明填充，透明度决定通透感' },
          { name: '--surface', type: 'color', desc: '浮层不透明底色，避免透出背后内容' },
          { name: '--line', type: 'rgba', desc: '发丝边框与分隔线，整套风格没有投影，层次全靠它' },
          { name: '--danger / --success / --warning', type: 'color', desc: '语义色：错误、成功、警告' },
          {
            name: 'data-theme',
            type: '"blue" | "graphite"',
            desc: '配色主题，写在 <html> 上；blue 为默认雾蓝，graphite 为中性灰阶',
          },
          {
            name: 'data-accent',
            type: '"default" | "blue" | "cyan" | "violet" | "green"',
            desc: '全局主色覆盖，写在 <html> 上；default 跟随配色主题',
          },
        ]}
      />
      <section className="mx-auto mt-10 w-full max-w-3xl">
        <h2 className="mb-3 text-sm font-semibold">进阶定制：主色、圆角、密度、毛玻璃强度</h2>
        <div className="glass rounded-xl p-6">
          <Customizer />
        </div>
      </section>
    </>
  );
}
