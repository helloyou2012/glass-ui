# Glass UI

基于 **Base UI + Tailwind CSS v4 + motion + lucide** 的 React 组件库。扁平蓝色毛玻璃风格：没有投影，层次靠模糊、半透明和发丝边框；支持浅色 / 深色 / 跟随系统，以及雾蓝 / 石墨两套配色主题。

## 三种使用方式

```bash
# 1) CLI（推荐）：自动解析依赖，把源码拷进你的项目
npx glass-ui init                 # 写入 glass.css 与基础 lib
npx glass-ui add button dialog    # 添加组件及它依赖的其他组件
npx glass-ui add --all            # 全部添加
npx glass-ui list                 # 列出所有组件

# 2) 手动拷贝：见下方“在你的项目里使用”
# 3) 直接把本仓库当作文档站运行：见下方“运行”
```

CLI 在本仓库的 `cli/` 目录，发布前运行 `npm run build:registry` 重新生成注册表。CLI 目前从包内文件拷贝，需要先把 `cli/` 发布到 npm 或本地 `npm link`。

## 运行

```bash
npm install
npm run dev      # 文档站，含每个组件的示例、用法与属性表
npm run build    # 类型检查 + 构建
npm test         # Vitest：交互与无障碍（axe）测试
npm run test:e2e # Playwright 视觉回归（见下方“测试”）
```

文档站使用 react-router 的 history 路由（`/` 为首页，`/button`、`/theme` 等为文档页）；部署到静态服务器时，需要把所有未匹配路径回退到 `index.html`。

## 目录

```
src/
  styles.css            设计令牌（CSS 变量）与 .glass / .surface 等工具类
  __tests__/            Vitest 测试
  lib/
    cn.ts               clsx + tailwind-merge
    theme.tsx           ThemeProvider / useTheme（light | dark | system）
    styles.ts           弹层共用样式 popupCls / itemCls
    use-slider.tsx      Tabs / Segmented 的滑动选中块
  components/ui/        所有组件，一个文件一个组件，index.ts 统一导出
  docs/                 每个组件一页文档 + Demo，index.ts 是页面注册表
  App.tsx               文档站本身：AppShell + SidebarNav + CommandPalette
```

## 在你的项目里使用

组件以源码形式分发，直接把需要的文件拷进你的项目即可：

1. 安装依赖：`@base-ui/react` `motion` `lucide-react` `clsx` `tailwind-merge`，表单相关再加 `react-hook-form` `zod` `@hookform/resolvers`。
2. 拷贝 `src/styles.css` 里的令牌和 `@utility` 到你的全局样式，并保留 `@custom-variant dark`。
3. 拷贝 `src/lib/cn.ts`，以及组件用到的 `theme.tsx`、`styles.ts`、`use-slider.tsx`。
4. 在应用根部包上 Provider：

```tsx
<ThemeProvider>
  <TooltipProvider>
    <ToastProvider>
      <App />
    </ToastProvider>
  </TooltipProvider>
</ThemeProvider>
```

5. 在 `index.html` 的 `<head>` 里加入防闪烁脚本（先于页面渲染给 `<html>` 加 `dark` 类）：

```html
<script>
  try {
    var t = localStorage.getItem("glass-theme") || "system";
    var p = localStorage.getItem("glass-palette");
    var a = localStorage.getItem("glass-accent");
    var d = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    var root = document.documentElement;
    root.classList.toggle("dark", d);
    root.dataset.theme = p === "graphite" ? "graphite" : "blue";
    root.dataset.accent = ["blue", "cyan", "violet", "green"].includes(a) ? a : "default";
    if (localStorage.getItem("glass-transparency") === "off") root.dataset.glass = "off";
  } catch (e) {}
</script>
```

## 主题

颜色全是 CSS 变量：浅色在 `:root`，深色在 `.dark`。改主色只需：

```css
:root { --primary: #0a8fb3; --primary-hi: #2cc4e8; }
.dark { --primary: #2cc4e8; --primary-hi: #7fdcf2; }
```

配色主题写在 `<html data-theme="...">` 上：`blue`（默认，雾蓝毛玻璃）或 `graphite`（石墨中性灰阶，浅色 `#f5f5f5` / 白卡片，深色 `#070707` / 深灰浮层，配低饱和的绿 / 琥珀 / 红语义色）。主色覆盖写在 `<html data-accent="...">` 上：`default`（跟随配色主题）、`blue`、`cyan`、`violet`、`green`，会同时覆盖 `--primary` / `--primary-hi` / `--solid`，对两套配色全局生效。外观、配色、主色分别保存在 `localStorage` 的 `glass-theme`（`light | dark | system`）、`glass-palette`（`blue | graphite`）和 `glass-accent`；`ThemeToggle` 提供「外观」与「配色」两组切换，跨标签页切换会自动同步。

三种底：

| 类 | 用途 |
| --- | --- |
| `.glass` | 半透明毛玻璃，平铺的卡片、输入框、分段控件容器 |
| `.glass-strong` | 更实的玻璃，选中块 |
| `.surface` | **不透明**，浮在内容上的弹层，避免透出背后内容 |

## 组件一览

基础：Button Badge Card Separator Spinner Accordion ScrollArea Kbd Typography Layout（Stack / Grid / Container） Carousel
导航：Tabs Breadcrumb Pagination Stepper AppShell ResizablePanels Tree
表单：Input Textarea Select Combobox NumberField Checkbox Switch RadioGroup Slider Segmented Calendar DatePicker TagInput FileUpload OtpInput Rating ColorPicker Form（react-hook-form + zod）
数据展示：Table / DataTable（搜索、表头筛选、排序、选择、分页与每页条数、虚拟滚动） SortableList Kanban Avatar Skeleton Stat Sparkline BarMeter Chart Timeline EmptyState
反馈：Progress Alert Toast
浮层：Dialog Sheet Popover Tooltip Menu ContextMenu Command PreviewCard

## Playground

文档站的“Playground 在线编辑”页可以在浏览器里改代码并实时预览（用 esbuild-wasm 编译 TSX，再用 `new Function` 执行；编辑器是 CodeMirror 6）。文档里的代码块由 shiki 高亮（按需加载，只带 TSX 语法），两者共用 `styles.css` 里的 `--code-*` 变量，随浅色 / 深色 / 雾蓝 / 石墨主题切换。如果你把文档站部署在禁止 `unsafe-eval` 的内容安全策略下，这一页会自动退化为只读的示例代码。

## 毛玻璃降级

系统开启“降低透明度”、浏览器不支持 `backdrop-filter`、或给 `<html>` 加 `data-glass="off"` 时，会去掉模糊、把玻璃填充换成不透明的 `--surface`，布局不变。`prefers-contrast: more` 时会加深边框与次要文字。详见文档站“毛玻璃降级与性能”。

## 测试

- `npm test`：Vitest + Testing Library，覆盖按钮、表单控件、Tabs、Dialog、Command、DataTable、FormField（zod）、Tree、OtpInput 等的交互，以及基础组件的 axe 无障碍检查。
- `npm run test:e2e`：Playwright 视觉回归（浅色 / 深色 × 桌面 / 手机）。**这部分只写好了配置和用例，还没有在 CI 或本地跑过**；首次需要 `npx playwright install` 并用 `--update-snapshots` 生成基准图。

## 约定

- 受控组件统一用 `value` + `onValueChange`；非受控用 `defaultValue`。
- 带错误态的输入类组件都有 `invalid`，并设置 `aria-invalid`。
- 不使用投影；需要强调层级时用 `.glass-strong` 或 `.surface` 加 1px 边框。
- 动画只用 motion 的弹簧或 CSS 的 `data-starting-style` / `data-ending-style`，并尊重系统的“减少动态效果”。

## 已知不足

见文档站“无障碍与键盘”页的“已知待改进”。
