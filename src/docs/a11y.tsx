import { Alert, Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui';

const rows: [string, string, string][] = [
  ['Button / Menu / ContextMenu', 'Tab 聚焦；Enter、空格激活；菜单内 ↑↓ 移动、Enter 选择、Esc 关闭', 'Base UI'],
  ['Checkbox / Switch', '空格切换；Switch 带 role=switch', 'Base UI'],
  ['RadioGroup', 'Tab 进入组，← → ↑ ↓ 切换选项', 'Base UI'],
  ['Tabs', '← → 切换，Home / End 跳到首尾', 'Base UI'],
  ['Segmented', '方向键在选项间移动，空格或 Enter 选择', 'Base UI ToggleGroup'],
  ['Select / Combobox', '↑↓ 移动、Enter 选择、Esc 关闭；Select 支持输入首字母跳转', 'Base UI'],
  ['Slider / NumberField', '← → 或 ↑↓ 调整；Slider 支持 Home / End、PageUp / PageDown', 'Base UI'],
  ['Calendar', '方向键逐日移动，PageUp / PageDown 切月（Shift 切年），Home / End 跳到本周首尾', '自实现'],
  ['Dialog / Sheet', '打开时焦点锁在内部，Esc 关闭，关闭后焦点回到触发元素', 'Base UI'],
  ['Popover / PreviewCard / Tooltip', 'Popover 可键盘打开；Tooltip 在聚焦时显示；PreviewCard 仅悬停触发', 'Base UI'],
  ['Command', '↑↓ 选择、Enter 执行、Esc 关闭，⌘K / Ctrl+K 唤起', '自实现，role=listbox'],
  ['Toast', '通知区域为 live region，由屏幕阅读器播报', 'Base UI'],
  ['Accordion', 'Enter / 空格展开，↑↓ 在标题间移动', 'Base UI'],
  ['Pagination / Breadcrumb / Stepper', 'Tab 逐个聚焦；当前项带 aria-current', '自实现'],
  ['DataTable', '排序表头与行选择均为原生按钮 / 复选框，可 Tab 操作，排序状态通过 aria-sort 播报', '自实现'],
];

const notes = [
  '对比度按默认背景实测：次要文字浅色约 5.2:1、深色约 6:1，主按钮白字约 4.5:1，均达到 AA。换成自己的背景图或主色后需要重新检查',
  'Switch、Checkbox、Progress 等非文字的蓝色填充，与背景的对比度约 3:1，属于 WCAG 对界面组件的最低要求',
];

export default function A11yDoc() {
  return (
    <article className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">无障碍与键盘操作</h1>
      <p className="mt-2 text-muted">
        交互行为主要由 Base UI 提供，它负责焦点管理、键盘操作和 ARIA
        属性；本库在其上只做样式和动效。下表是各组件的键盘行为，方便你验收。
      </p>

      <h2 className="mb-3 mt-8 text-sm font-semibold">全局约定</h2>
      <ul className="list-disc space-y-1.5 pl-5 text-[13px] text-muted">
        <li>
          所有可聚焦元素都有 <code className="font-mono text-primary">focus-ring</code>
          ，只在键盘聚焦时显示蓝色轮廓，鼠标点击不会出现。
        </li>
        <li>
          浮层（Select、Menu、Dialog 等）使用不透明的 <code className="font-mono text-primary">surface</code>
          ，保证文字可读。
        </li>
        <li>系统开启“减少动态效果”时，所有过渡和动画时长会被压到几乎为 0。</li>
        <li>纯图标按钮都带 aria-label，错误提示带 role=alert。</li>
        <li>
          图表（BarChart / LineChart / DonutChart）带 <code className="font-mono text-primary">role="img"</code>
          与包含数据摘要的 aria-label，屏幕阅读器可以读到具体数值。
        </li>
      </ul>

      <h2 className="mb-3 mt-8 text-sm font-semibold">键盘操作一览</h2>
      <Table>
        <TableHeader>
          <tr>
            <TableHead>组件</TableHead>
            <TableHead>键盘行为</TableHead>
            <TableHead>来源</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.map(([a, b, c]) => (
            <TableRow key={a}>
              <TableCell className="whitespace-nowrap font-medium">{a}</TableCell>
              <TableCell className="py-2 text-muted">{b}</TableCell>
              <TableCell>
                <Badge tone={c.startsWith('Base') ? 'blue' : 'neutral'}>{c}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <h2 className="mb-3 mt-8 text-sm font-semibold">注意事项</h2>
      <Alert tone="info" title="对比度说明">
        <ul className="mt-1 list-disc space-y-1 pl-4">
          {notes.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Alert>
    </article>
  );
}
