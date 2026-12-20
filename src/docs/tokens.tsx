import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui';

const radius = [
  ['rounded-md', '6px', '按钮 sm、标签、菜单项'],
  ['rounded-lg', '8px', '按钮 md、输入框、分段控件'],
  ['rounded-xl', '12px', '卡片、弹层、表格容器'],
  ['rounded-2xl', '16px', '对话框、面板、命令面板'],
  ['rounded-full', '9999px', '徽标、头像、滑块'],
];
const type = [
  ['text-xs', '12px', '属性表、辅助说明、徽标'],
  ['text-[13px]', '13px', '组件内正文、按钮、菜单、输入'],
  ['text-[13.5px]', '13.5px', '页面正文（body）'],
  ['text-sm', '14px', '卡片标题、侧栏品牌'],
  ['text-xl / text-2xl', '20 / 24px', '数值、页面标题'],
  ['text-4xl / 6xl', '36 / 60px', '首页大标题'],
];
const control = [
  ['sm', '24–28px', 'h-6 / h-7'],
  ['md', '32px', 'h-8，按钮、输入、选择器的默认高度'],
  ['lg', '40px', 'h-10，主要操作按钮、验证码格'],
];
const motion = [
  ['按压 / 悬浮回弹', 'spring · stiffness 400–500，damping 28–30', 'Button、Card'],
  ['选中块滑动', 'spring · stiffness 520，damping 40', 'Tabs、Segmented、ThemeToggle'],
  [
    '弹层出入场',
    'spring · stiffness 420–480，damping 34–40；或 CSS 150ms',
    'Dialog、Sheet、Command；Select、Menu、Popover、Tooltip',
  ],
  ['进度与高度过渡', 'CSS · 200–500ms ease-out', 'Progress、Accordion'],
  ['降低动态效果', '时长压到 0.01ms', 'prefers-reduced-motion 全局生效'],
];
const blur = [
  ['--blur', '24px · saturate 160%', '.glass'],
  ['--blur-strong', '32px · saturate 180%', '.glass-strong'],
  ['无模糊', 'none', '.surface，以及三种降级情形'],
];

function Section({ title, head, rows }: { title: string; head: string[]; rows: (string | React.ReactNode)[][] }) {
  return (
    <>
      <h2 className="mb-3 mt-8 text-sm font-semibold">{title}</h2>
      <Table>
        <TableHeader>
          <tr>
            {head.map((h) => (
              <TableHead key={h}>{h}</TableHead>
            ))}
          </tr>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={i}>
              {r.map((c, j) => (
                <TableCell
                  key={j}
                  className={j === 0 ? 'whitespace-nowrap font-mono text-xs text-primary' : 'py-2 text-muted'}
                >
                  {c}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}

export default function TokensDoc() {
  return (
    <article className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">设计令牌</h1>
      <p className="mt-2 text-muted">
        这一页汇总组件里实际用到的尺寸、字号、圆角和动效规则，来自源码本身。颜色令牌见“主题与定制”。间距统一用 4px
        网格。
      </p>

      <h2 className="mb-3 mt-8 text-sm font-semibold">圆角</h2>
      <div className="flex flex-wrap gap-4">
        {radius.map(([c, px]) => (
          <div key={c} className="text-center text-xs text-muted">
            <div className="glass mb-1.5 size-14" style={{ borderRadius: px }} />
            {px}
          </div>
        ))}
      </div>
      <Section title="圆角用途" head={['类', '数值', '用在']} rows={radius} />
      <Section title="字号" head={['类', '数值', '用在']} rows={type} />
      <Section title="控件高度" head={['尺寸', '高度', '说明']} rows={control} />
      <Section title="模糊" head={['变量', '数值', '对应']} rows={blur} />
      <Section title="动效" head={['场景', '参数', '组件']} rows={motion} />
    </article>
  );
}
