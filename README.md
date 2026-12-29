# Glass UI

基于 **Base UI + Tailwind CSS v4 + motion + lucide** 的 React 组件库，采用扁平蓝色毛玻璃风格：没有投影，层次靠模糊、半透明和发丝边框建立。支持浅色 / 深色 / 跟随系统，以及雾蓝 / 石墨两套配色主题。

- 组件以源码形式分发，可直接拷贝，也可通过 CLI 按需添加
- 完整的文档站：示例预览、用法、属性表与在线 Playground
- 交互与无障碍约定统一（受控接口、`invalid` 错误态、axe 测试）

## 快速开始

```bash
npm install
npm run dev      # 启动文档站
npm run build    # 类型检查 + 生产构建
npm run preview  # 预览构建产物
```

文档站使用 react-router 的 history 路由：`/` 为首页，`/button`、`/theme` 等为文档页。部署到静态服务器时，需要把所有未匹配路径回退到 `index.html`。

### 部署到 Cloudflare

项目已配置 `wrangler.jsonc`（Cloudflare Workers 静态资源，`not_found_handling: "single-page-application"` 负责 history 路由回退）：

```bash
npx wrangler login   # 首次需要登录 Cloudflare 账号
pnpm deploy          # 构建并部署
```

其他脚本：

| 命令 | 说明 |
| --- | --- |
| `npm test` | Vitest 单元测试与 axe 无障碍检查 |
| `npm run test:e2e` | Playwright 视觉回归 |
| `npm run lint` / `npm run check` | Biome 检查 |
| `npm run format` | Biome 格式化 |
| `npm run build:registry` | 重新生成 CLI 注册表 |

## 使用方式

### 1. CLI（推荐）

```bash
npx glass-ui init                 # 写入 glass.css 与基础 lib
npx glass-ui add button dialog    # 添加组件及它依赖的其他组件
npx glass-ui add --all            # 全部添加
npx glass-ui add-block dashboard  # 页面模板：login / settings / dashboard / list-detail / chatbox / users / roles / audit
npx glass-ui list                 # 列出所有组件
```

CLI 位于 `cli/` 目录，目前从包内文件拷贝。使用前需要先把 `cli/` 发布到 npm 或本地 `npm link`；修改组件源码后运行 `npm run build:registry` 重新生成注册表。

### 2. 手动拷贝

1. 安装依赖：`@base-ui/react`、`motion`、`lucide-react`、`clsx`、`tailwind-merge`；日期组件再加 `dayjs`，表单相关再加 `react-hook-form`、`zod`、`@hookform/resolvers`。
2. 拷贝 `src/styles.css` 中的设计令牌与 `@utility` 到全局样式，并保留 `@custom-variant dark`。
3. 拷贝 `src/lib/cn.ts`，以及组件用到的 `theme.tsx`（连同 `customize.ts`、`accent.ts`）、`styles.ts`、`use-slider.tsx`。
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
    var v = JSON.parse(localStorage.getItem("glass-custom-vars") || "null");
    var vars = (v && v[d ? "dark" : "light"]) || {};
    for (var k in vars) root.style.setProperty(k, vars[k]);
  } catch (e) {}
</script>
```

## 主题与定制

颜色全部是 CSS 变量：浅色定义在 `:root`，深色定义在 `.dark`。

- **外观**：`<html class="dark">`，保存在 `localStorage` 的 `glass-theme`（`light | dark | system`）。
- **配色**：`<html data-theme="blue | graphite">`，保存在 `glass-palette`。`blue` 是默认雾蓝毛玻璃；`graphite` 是石墨中性灰阶（浅色 `#f5f5f5` / 白卡片，深色 `#070707` / 深灰浮层，配低饱和语义色）。
- **主色**：`<html data-accent="default | blue | cyan | violet | green">`，保存在 `glass-accent`，会覆盖 `--primary` / `--primary-hi` / `--solid`，对两套配色全局生效。
- `ThemeToggle` 提供「外观」与「配色」切换，跨标签页自动同步。

- **进阶定制**：任意主色（按对比度自动推导浅 / 深两套）、圆角、控件密度、玻璃不透明度与模糊，可在“主题与定制”页调整并导出 CSS；代码里用 `useTheme()` 的 `custom / setCustom / resetCustom`。

改主色只需覆盖变量：

```css
:root { --primary: #0a8fb3; --primary-hi: #2cc4e8; }
.dark { --primary: #2cc4e8; --primary-hi: #7fdcf2; }
```

常用的底色与状态类：

| 类 | 用途 |
| --- | --- |
| `.glass` | 半透明毛玻璃，平铺的卡片、输入框、分段控件容器 |
| `.glass-strong` | 更实的玻璃，选中块 |
| `.surface` | **不透明**，浮在内容上的弹层，避免透出背后内容 |
| `bg-hover` | 悬停背景（`--hover`） |
| `bg-active` | 选中 / 激活背景（`--active`） |
| `bg-fill` | 行内代码、进度条轨道等浅色底（`--fill`） |

## 组件一览

| 分类 | 组件 |
| --- | --- |
| 基础 | Button、Badge、Card、Separator、Spinner、Accordion、ScrollArea、Kbd、Typography、Layout（Stack / Grid / Container）、Carousel、Toolbar、CopyButton |
| 导航 | Tabs、Breadcrumb、Pagination、Stepper、AppShell、ResizablePanels、Tree、Menubar、NavigationMenu |
| 表单 | Input、Textarea、Select、Combobox、NumberField、Checkbox、Switch、RadioGroup、Slider、Segmented、Calendar、DatePicker、TagInput、FileUpload、OtpInput、Rating、ColorPicker、Fieldset、InputGroup、Autocomplete、DateRangePicker、TimePicker、Form（react-hook-form + zod） |
| AI | ChatComposer、MessageList、TypingIndicator、ReasoningBlock、ToolCall、ToolCallGroup、TaskPlan、ConfirmPrompt、ClarifyPrompt、Markdown、MarkdownEditor、ModelSelector、ContextMeter、PromptSuggestions、CitationList |
| 数据展示 | Table / DataTable（搜索、表头筛选、排序、选择、分页与每页条数、虚拟滚动）、SortableList、Kanban、Avatar、Skeleton、Stat、Sparkline、BarMeter、Chart、Timeline、EmptyState、AvatarGroup、ImagePreview |
| 反馈 | Progress、CircularProgress、Alert、Toast |
| 浮层 | Dialog、Sheet、Popover、Tooltip、Menu、ContextMenu、Command、PreviewCard、AlertDialog、Drawer |

页面模板在 `src/blocks/`：登录页、设置页、数据仪表盘、列表详情页、AI 对话页（ChatBox），以及管理端模板：用户管理、角色权限、审计日志。

## 文档站

- **Playground**：在线编辑 TSX 并实时预览。使用 esbuild-wasm 编译，CodeMirror 6 作为编辑器，shiki 负责代码块高亮；高亮颜色走 `styles.css` 中的 `--code-*` 变量，随主题切换。在禁止 `unsafe-eval` 的 CSP 下会自动退化为只读示例代码。
- **毛玻璃降级**：系统开启“降低透明度”、浏览器不支持 `backdrop-filter`，或给 `<html>` 加 `data-glass="off"` 时，会去掉模糊并把玻璃填充换成不透明的 `--surface`，布局不变；`prefers-contrast: more` 时会加深边框与次要文字。详见文档站“毛玻璃降级与性能”。

## 目录结构

```
src/
  styles.css            设计令牌（CSS 变量）、.glass / .surface 工具类与代码高亮配色
  __tests__/            Vitest 测试
  lib/
    cn.ts               clsx + tailwind-merge
    theme.tsx           ThemeProvider / useTheme（light | dark | system）
    styles.ts           弹层共用样式 popupCls / itemCls
    use-slider.tsx      Tabs / Segmented / ThemeToggle 的滑动选中块
  components/ui/        所有组件，一个文件一个组件，index.ts 统一导出
  docs/                 每个组件一页文档 + Demo，index.ts 是页面注册表
    Highlight.tsx       shiki 代码高亮
    CodeEditor.tsx      CodeMirror 6 编辑器
    live.ts             esbuild-wasm 编译 TSX
  App.tsx               文档站外壳：路由、AppShell、SidebarNav、CommandPalette
  landing.tsx           首页
  main.tsx              入口（BrowserRouter + Provider）
```

## 测试

- `npm test`：Vitest + Testing Library，覆盖按钮、表单控件、Tabs、Dialog、Command、DataTable、FormField（zod）、Tree、OtpInput 等的交互，以及基础组件的 axe 无障碍检查。
- `npm run test:e2e`：Playwright 视觉回归（浅色 / 深色 × 桌面 / 手机）。**这部分只写好了配置和用例，还没有在 CI 或本地跑过**；首次需要 `npx playwright install` 并用 `--update-snapshots` 生成基准图。

## 约定

- 受控组件统一用 `value` + `onValueChange`；非受控用 `defaultValue`。
- 带错误态的输入类组件都有 `invalid`，并设置 `aria-invalid`。
- 不使用投影；需要强调层级时用 `.glass-strong` 或 `.surface` 加 1px 边框。
- 动画只用 motion 的弹簧或 CSS 的 `data-starting-style` / `data-ending-style`，并尊重系统的“减少动态效果”。

## 注意事项

对比度相关说明见文档站“无障碍与键盘”页的“注意事项”。
