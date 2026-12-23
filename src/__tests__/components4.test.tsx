import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import {
  AlertDialog,
  Autocomplete,
  AvatarGroup,
  BarChart,
  Button,
  Calendar,
  CircularProgress,
  type Column,
  CopyButton,
  DataTable,
  type DateRange,
  DateRangePicker,
  Drawer,
  Fieldset,
  ImagePreview,
  InputGroup,
  LineChart,
  Menubar,
  NavigationMenu,
  NavigationMenuLink,
  selectRange,
  TimePicker,
  Toolbar,
  ToolbarButton,
} from '../components/ui';
import { compactNumber, niceTicks } from '../lib/ticks';

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

function ControlledRangeCalendar({ onChange }: { onChange: (range: DateRange) => void }) {
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  return (
    <Calendar
      mode="range"
      range={range}
      onRangeChange={(next) => {
        setRange(next);
        onChange(next);
      }}
    />
  );
}

function ControlledDateRangePicker() {
  const [value, setValue] = useState<DateRange>();
  return <DateRangePicker value={value} onValueChange={setValue} />;
}

function ControlledTimePicker() {
  const [value, setValue] = useState<string | null>('09:00');
  return (
    <>
      <TimePicker value={value} onValueChange={setValue} />
      <output data-testid="out">{value}</output>
    </>
  );
}

function ControlledAutocomplete() {
  const [value, setValue] = useState('');
  return (
    <>
      <Autocomplete
        items={['北京', '上海', '广州', '深圳']}
        value={value}
        onValueChange={setValue}
        placeholder="城市"
      />
      <output data-testid="out">{value}</output>
    </>
  );
}

describe('niceTicks', () => {
  it('常见区间得到 1/2/5 倍数的刻度', () => {
    expect(niceTicks(0, 100).ticks).toEqual([0, 50, 100]);
    expect(niceTicks(0, 87)).toMatchObject({ min: 0, max: 100 });
    expect(niceTicks(0, 3.2).ticks).toEqual([0, 1, 2, 3, 4]);
    expect(niceTicks(0, 1).ticks).toEqual([0, 0.5, 1]);
  });
  it('覆盖原区间、等距、单调；支持负数与相等的上下界', () => {
    for (const [lo, hi] of [
      [0, 7],
      [-30, 55],
      [12, 18],
      [0, 123456],
      [5, 5],
      [0, 0.04],
    ] as const) {
      const { ticks, min, max } = niceTicks(lo, hi);
      expect(min).toBeLessThanOrEqual(lo);
      expect(max).toBeGreaterThanOrEqual(hi);
      const step = ticks[1] - ticks[0];
      ticks.forEach((t, i) => {
        if (i > 0) expect(t - ticks[i - 1]).toBeCloseTo(step, 8);
      });
    }
  });
  it('compactNumber', () => {
    expect([compactNumber(999), compactNumber(1200), compactNumber(2_500_000)]).toEqual(['999', '1.2k', '2.5M']);
  });
});

describe('Chart 进阶', () => {
  const labels = ['一月', '二月', '三月'];
  it('BarChart：坐标轴刻度、分组与堆叠', () => {
    const series = [
      { name: '前端', data: [3, 5, 2] },
      { name: '后端', data: [4, 1, 6] },
    ];
    const { rerender } = render(<BarChart labels={labels} series={series} />);
    expect(screen.getAllByTestId('bar')).toHaveLength(6);
    expect(screen.getByText('前端')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    rerender(<BarChart labels={labels} series={series} stacked />);
    expect(screen.getAllByTestId('bar')).toHaveLength(6);
  });
  it('BarChart：悬停显示该分类下所有系列的数值', async () => {
    render(
      <BarChart
        labels={labels}
        series={[
          { name: 'A', data: [3, 5, 2] },
          { name: 'B', data: [4, 1, 6] },
        ]}
      />,
    );
    const category = screen.getAllByTestId('bar')[2]?.parentElement?.parentElement;
    if (!category) throw new Error('Expected the second chart category to render');
    await userEvent.hover(category);
    expect(await screen.findAllByText('二月')).toHaveLength(2); // x 轴一处 + 悬停提示一处
    expect(screen.getByText('A 5')).toBeInTheDocument();
    expect(screen.getByText('B 1')).toBeInTheDocument();
  });
  it('BarChart：旧的 data 写法仍然可用，showAxis={false} 隐藏坐标轴', () => {
    render(<BarChart data={[{ label: 'x', value: 8 }]} showAxis={false} />);
    expect(screen.getAllByTestId('bar')).toHaveLength(1);
    expect(screen.queryByText('10')).not.toBeInTheDocument();
  });
  it('LineChart：area 才画面积；坐标轴有刻度', () => {
    const props = { labels, series: [{ name: 'CPU', data: [30, 50, 40] }] };
    const { rerender } = render(<LineChart {...props} />);
    expect(screen.queryAllByTestId('area')).toHaveLength(0);
    expect(screen.getByRole('img', { name: /折线图：CPU/ })).toBeInTheDocument();
    rerender(<LineChart {...props} area />);
    expect(screen.getAllByTestId('area')).toHaveLength(1);
  });
});

describe('selectRange 与区间日历', () => {
  const empty: DateRange = { from: null, to: null };
  it('没有起点 → 设起点；有起点 → 补终点；点到起点之前 → 互换；选满后重新开始', () => {
    const a = selectRange(empty, d(2026, 12, 10));
    expect(a).toEqual({ from: d(2026, 12, 10), to: null });
    expect(selectRange(a, d(2026, 12, 15))).toEqual({ from: d(2026, 12, 10), to: d(2026, 12, 15) });
    expect(selectRange(a, d(2026, 12, 5))).toEqual({ from: d(2026, 12, 5), to: d(2026, 12, 10) });
    expect(selectRange({ from: d(2026, 12, 5), to: d(2026, 12, 10) }, d(2026, 12, 20))).toEqual({
      from: d(2026, 12, 20),
      to: null,
    });
  });
  it('Calendar range：依次点击两天得到区间；区间内的天带 data-in-range', async () => {
    const fn = vi.fn();
    render(<ControlledRangeCalendar onChange={fn} />);
    const now = new Date(),
      y = now.getFullYear(),
      m = now.getMonth() + 1;
    const day = (n: number) => screen.getByRole('button', { name: `${y}年${m}月${n}日` });
    await userEvent.click(day(10));
    await userEvent.click(day(14));
    expect(fn).toHaveBeenLastCalledWith({ from: d(y, m, 10), to: d(y, m, 14) });
    expect(day(12)).toHaveAttribute('data-in-range');
    expect(day(15)).not.toHaveAttribute('data-in-range');
    expect(day(10)).toHaveAttribute('aria-pressed', 'true');
    expect(day(14)).toHaveAttribute('aria-pressed', 'true');
  });
  it('Calendar range：只选了起点时，悬停预览区间', async () => {
    render(
      <Calendar
        mode="range"
        range={{ from: new Date(new Date().getFullYear(), new Date().getMonth(), 10), to: null }}
      />,
    );
    const n = new Date(),
      y = n.getFullYear(),
      m = n.getMonth() + 1;
    await userEvent.hover(screen.getByRole('button', { name: `${y}年${m}月13日` }));
    expect(screen.getByRole('button', { name: `${y}年${m}月11日` })).toHaveAttribute('data-in-range');
    expect(screen.getByRole('button', { name: `${y}年${m}月14日` })).not.toHaveAttribute('data-in-range');
  });
});

describe('DateRangePicker / TimePicker', () => {
  it('DateRangePicker：点快捷项“今天”直接确定并关闭', async () => {
    const fn = vi.fn();
    render(<DateRangePicker onValueChange={fn} />);
    await userEvent.click(screen.getByRole('button', { name: /选择日期范围/ }));
    await userEvent.click(await screen.findByRole('button', { name: '今天' }));
    const t = new Date();
    const day = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    expect(fn).toHaveBeenCalledWith({ from: day, to: day });
    await waitFor(() => expect(screen.queryByRole('button', { name: '今天' })).not.toBeInTheDocument());
  });
  it('DateRangePicker：手动点两天后确定，触发按钮显示区间', async () => {
    render(<ControlledDateRangePicker />);
    await userEvent.click(screen.getByRole('button', { name: /选择日期范围/ }));
    const n = new Date(),
      y = n.getFullYear(),
      m = n.getMonth() + 1;
    await userEvent.click(await screen.findByRole('button', { name: `${y}年${m}月3日` }));
    expect(screen.getByText(/请选择终点/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: `${y}年${m}月8日` }));
    const pad = (x: number) => String(x).padStart(2, '0');
    expect(await screen.findByRole('button', { name: `${y}-${pad(m)}-03 ~ ${y}-${pad(m)}-08` })).toBeInTheDocument();
  });
  it('TimePicker：先选小时再选分钟，得到 HH:mm 并关闭；分钟按步长生成', async () => {
    const fn = vi.fn();
    render(<TimePicker onValueChange={fn} minuteStep={15} />);
    await userEvent.click(screen.getByRole('button', { name: /选择时间/ }));
    const mins = within(await screen.findByRole('listbox', { name: '分钟' }))
      .getAllByRole('option')
      .map((o) => o.textContent);
    expect(mins).toEqual(['00', '15', '30', '45']);
    await userEvent.click(within(screen.getByRole('listbox', { name: '小时' })).getByRole('option', { name: '14' }));
    expect(fn).toHaveBeenLastCalledWith('14:00');
    await userEvent.click(within(screen.getByRole('listbox', { name: '分钟' })).getByRole('option', { name: '30' }));
    expect(fn).toHaveBeenLastCalledWith('00:30'); // 非受控场景下没有保存小时，分钟按 00 点补
    await waitFor(() => expect(screen.queryByRole('listbox', { name: '小时' })).not.toBeInTheDocument());
  });
  it('TimePicker：受控时分钟选择保留已选小时', async () => {
    render(<ControlledTimePicker />);
    await userEvent.click(screen.getByRole('button', { name: '09:00' }));
    await userEvent.click(
      within(await screen.findByRole('listbox', { name: '分钟' })).getByRole('option', { name: '45' }),
    );
    expect(screen.getByTestId('out')).toHaveTextContent('09:45');
  });
});

describe('Autocomplete', () => {
  it('输入过滤建议；点建议填入；也允许自由输入', async () => {
    render(<ControlledAutocomplete />);
    const input = screen.getByPlaceholderText('城市');
    await userEvent.type(input, '海');
    expect((await screen.findAllByRole('option')).map((o) => o.textContent)).toEqual(['上海']);
    await userEvent.click(screen.getByRole('option', { name: '上海' }));
    expect(screen.getByTestId('out')).toHaveTextContent('上海');
    await userEvent.clear(input);
    await userEvent.type(input, '杭州');
    expect(screen.getByTestId('out')).toHaveTextContent('杭州');
  });
});

describe('AlertDialog', () => {
  it('确认成功后关闭；异步时按钮显示加载', async () => {
    let done!: () => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((r) => {
          done = r;
        }),
    );
    render(
      <AlertDialog
        trigger={<Button>删除</Button>}
        title="删除项目？"
        description="无法撤销"
        danger
        confirmText="删除"
        onConfirm={onConfirm}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: '删除' }));
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: '删除' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(within(screen.getByRole('alertdialog')).getByRole('button', { name: '取消' })).toBeDisabled();
    done();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });
  it('确认失败时保持打开；取消关闭', async () => {
    render(
      <AlertDialog trigger={<Button>提交</Button>} title="确定？" onConfirm={() => Promise.reject(new Error('x'))} />,
    );
    await userEvent.click(screen.getByRole('button', { name: '提交' }));
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: '确认' }));
    await waitFor(() =>
      expect(within(screen.getByRole('alertdialog')).getByRole('button', { name: '确认' })).not.toBeDisabled(),
    );
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: '取消' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });
});

describe('Drawer', () => {
  it('打开后有标题与拖动手柄，Esc 关闭', async () => {
    render(
      <Drawer trigger={<Button>筛选</Button>} title="筛选条件">
        内容
      </Drawer>,
    );
    await userEvent.click(screen.getByRole('button', { name: '筛选' }));
    expect(await screen.findByText('筛选条件')).toBeInTheDocument();
    expect(screen.getByTestId('drawer-handle')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('筛选条件')).not.toBeInTheDocument());
  });
});

describe('Menubar / NavigationMenu / Toolbar', () => {
  it('Menubar：打开菜单并执行条目', async () => {
    const fn = vi.fn();
    render(
      <Menubar
        menus={[
          { label: '文件', items: [{ label: '新建', onSelect: fn }, 'separator', { label: '退出' }] },
          { label: '编辑', items: [{ label: '撤销' }] },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole('menuitem', { name: '文件' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '新建' }));
    expect(fn).toHaveBeenCalledOnce();
  });
  it('NavigationMenu：普通链接与带面板的项', async () => {
    render(
      <NavigationMenu
        items={[
          { label: '文档', content: <NavigationMenuLink href="/a" title="快速开始" description="五分钟上手" /> },
          { label: '博客', href: '/blog' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: '博客' })).toHaveAttribute('href', '/blog');
    await userEvent.click(screen.getByRole('button', { name: '文档' }));
    expect(await screen.findByRole('link', { name: /快速开始/ })).toHaveAttribute('href', '/a');
  });
  it('Toolbar：只有一个按钮在 Tab 序列里，方向键移动焦点', async () => {
    render(
      <Toolbar aria-label="格式">
        <ToolbarButton>粗体</ToolbarButton>
        <ToolbarButton pressed>斜体</ToolbarButton>
        <ToolbarButton>下划线</ToolbarButton>
      </Toolbar>,
    );
    expect(screen.getByRole('button', { name: '斜体' })).toHaveAttribute('aria-pressed', 'true');
    screen.getByRole('button', { name: '粗体' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: '斜体' })).toHaveFocus();
  });
});

describe('小组件', () => {
  it('InputGroup：前后缀与错误态', () => {
    render(
      <label htmlFor="test-input-group">
        网址
        <InputGroup id="test-input-group" prefix="https://" suffix=".com" invalid defaultValue="glass" />
      </label>,
    );
    expect(screen.getByText('https://')).toBeInTheDocument();
    expect(screen.getByText('.com')).toBeInTheDocument();
    expect(screen.getByLabelText(/网址/)).toHaveAttribute('aria-invalid', 'true');
  });
  it('Fieldset：组名成为分组的可访问名称', () => {
    render(
      <Fieldset legend="通知偏好" description="选择接收方式">
        <label>
          <input type="checkbox" />
          邮件
        </label>
      </Fieldset>,
    );
    expect(screen.getByRole('group', { name: '通知偏好' })).toBeInTheDocument();
  });
  it('CircularProgress：确定与不确定两种状态', () => {
    const { rerender } = render(<CircularProgress value={42} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    expect(screen.getByText('42%')).toBeInTheDocument();
    rerender(<CircularProgress />);
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
  });
  it('AvatarGroup：超出折叠为 +N，整体有成员名单', () => {
    render(<AvatarGroup max={2} people={[{ name: '林晓' }, { name: '陈默' }, { name: '王岚' }, { name: '赵宁' }]} />);
    expect(screen.getByText('+2')).toBeInTheDocument();
    expect(screen.getByRole('list')).toHaveAccessibleName('4 位成员：林晓、陈默、王岚、赵宁');
  });
  it('CopyButton：写入剪贴板并显示“已复制”', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const onCopy = vi.fn();
    render(<CopyButton value="npm i glass-ui" onCopy={onCopy} />);
    await userEvent.click(screen.getByRole('button', { name: '复制' }));
    expect(writeText).toHaveBeenCalledWith('npm i glass-ui');
    expect(onCopy).toHaveBeenCalledOnce();
    expect(await screen.findByText('已复制')).toBeInTheDocument();
  });
  it('ImagePreview：点缩略图打开大图，Esc 关闭', async () => {
    const src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'/>";
    render(<ImagePreview src={src} alt="封面" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '预览图片：封面' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('img', { name: '封面' })).toBeInTheDocument(); // 大图在对话框内
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
  it('axe：新增静态组件无违规', async () => {
    const { container } = render(
      <main>
        <label htmlFor="test-input-group-amount">
          金额
          <InputGroup id="test-input-group-amount" prefix="¥" suffix="元" />
        </label>
        <Fieldset legend="通知">
          <label>
            <input type="checkbox" />
            邮件
          </label>
        </Fieldset>
        <CircularProgress value={30} />
        <AvatarGroup people={[{ name: '林晓' }, { name: '陈默' }]} />
        <Toolbar aria-label="格式">
          <ToolbarButton>粗体</ToolbarButton>
          <ToolbarButton>斜体</ToolbarButton>
        </Toolbar>
        <BarChart data={[{ label: 'a', value: 1 }]} />
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('DataTable 进阶', () => {
  type R = { id: string; name: string; team: string; score: number; kids?: R[] };
  const data: R[] = [
    { id: '1', name: '林晓', team: '前端', score: 92 },
    { id: '2', name: '陈默', team: '后端', score: 85 },
    { id: '3', name: '王岚', team: '设计', score: 78 },
  ];
  const base: Column<R>[] = [
    { key: 'name', header: '姓名' },
    { key: 'team', header: '团队' },
    { key: 'score', header: '分数', align: 'right' },
  ];

  it('固定列：左右偏移按前面列的宽度与选择列累计', () => {
    const cols: Column<R>[] = [
      { key: 'name', header: '姓名', sticky: 'left', width: 100 },
      { key: 'team', header: '团队', sticky: 'left', width: 120 },
      { key: 'score', header: '分数', width: 100 },
      { key: 'id', header: '编号', sticky: 'right', width: 90 },
    ];
    render(<DataTable columns={cols} data={data} rowKey={(r) => r.id} selectable />);
    const cells = screen.getAllByRole('row')[1].querySelectorAll('td');
    expect(cells[0]).toHaveStyle({ left: '0px' }); // 选择列
    expect(cells[1]).toHaveStyle({ left: '40px' }); // 姓名：选择列 40
    expect(cells[2]).toHaveStyle({ left: '140px' }); // 团队：40 + 100
    expect(cells[4]).toHaveStyle({ right: '0px' }); // 编号固定在右
    expect(document.querySelector('col')).toBeTruthy(); // 固定列宽布局
    expect(screen.getByRole('table')).toHaveStyle({ tableLayout: 'fixed' });
  });
  it('没有任何宽度 / 固定 / 调整需求时，保持自动布局', () => {
    render(<DataTable columns={base} data={data} rowKey={(r) => r.id} />);
    expect(document.querySelector('colgroup')).toBeNull();
  });
  it('列宽调整：方向键改变宽度，Shift 加速，不低于最小宽度', async () => {
    render(
      <DataTable
        columns={[{ key: 'name', header: '姓名', width: 120, minWidth: 100 }, ...base.slice(1)]}
        data={data}
        rowKey={(r) => r.id}
        resizable
      />,
    );
    const h = screen.getByRole('separator', { name: '调整姓名列宽' });
    expect(h).toHaveAttribute('aria-valuenow', '120');
    h.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(h).toHaveAttribute('aria-valuenow', '130');
    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expect(h).toHaveAttribute('aria-valuenow', '100');
    await userEvent.keyboard('{ArrowLeft}');
    expect(h).toHaveAttribute('aria-valuenow', '100');
    expect(document.querySelector('col')).toHaveStyle({ width: '100px' });
  });
  it('列宽调整：指针拖动', () => {
    render(<DataTable columns={base} data={data} rowKey={(r) => r.id} resizable />);
    const h = screen.getByRole('separator', { name: '调整团队列宽' });
    fireEvent.pointerDown(h, { clientX: 300 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 345 }));
    fireEvent(window, new MouseEvent('pointerup'));
    expect(h).toHaveAttribute('aria-valuenow', String(160 + 45));
  });
  it('行展开：点击展开显示详情，再点收起；只展开被点的那一行', async () => {
    render(
      <DataTable columns={base} data={data} rowKey={(r) => r.id} renderExpanded={(r) => <p>{r.name} 的详情</p>} />,
    );
    const [b1, b2] = screen.getAllByRole('button', { name: '展开详情' });
    await userEvent.click(b1);
    expect(screen.getByText('林晓 的详情')).toBeInTheDocument();
    expect(screen.queryByText('陈默 的详情')).not.toBeInTheDocument();
    expect(b1).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(b2);
    expect(screen.getAllByTestId('detail-row')).toHaveLength(2);
    await userEvent.click(b1);
    expect(screen.queryByText('林晓 的详情')).not.toBeInTheDocument();
  });
  it('虚拟滚动模式下不显示展开按钮', () => {
    render(
      <DataTable
        columns={base}
        data={data}
        rowKey={(r) => r.id}
        renderExpanded={() => 'x'}
        virtual={{ height: 200 }}
      />,
    );
    expect(screen.queryByRole('button', { name: '展开详情' })).not.toBeInTheDocument();
  });

  const tree: R[] = [
    {
      id: 'a',
      name: '研发部',
      team: '-',
      score: 0,
      kids: [
        { id: 'a1', name: '前端组', team: '-', score: 0, kids: [{ id: 'a11', name: '林晓', team: '前端', score: 92 }] },
        { id: 'a2', name: '后端组', team: '-', score: 0 },
      ],
    },
    { id: 'b', name: '设计部', team: '-', score: 0 },
  ];
  const names = () =>
    screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.querySelector('td')?.textContent);
  it('树形：逐层展开，子行按层级缩进', async () => {
    render(<DataTable columns={base} data={tree} rowKey={(r) => r.id} getSubRows={(r) => r.kids} />);
    expect(names()).toEqual(['研发部', '设计部']);
    await userEvent.click(screen.getByRole('button', { name: '展开子行' }));
    expect(names()).toEqual(['研发部', '前端组', '后端组', '设计部']);
    await userEvent.click(screen.getAllByRole('button', { name: '展开子行' })[0]);
    expect(names()).toEqual(['研发部', '前端组', '林晓', '后端组', '设计部']);
    const pad = (name: string) => (screen.getByText(name) as HTMLElement).style.paddingLeft;
    expect([pad('研发部'), pad('前端组'), pad('林晓')]).toEqual(['0px', '16px', '32px']);
    await userEvent.click(screen.getAllByRole('button', { name: '收起子行' })[0]); // 收起研发部
    expect(names()).toEqual(['研发部', '设计部']);
  });
  it('树形：搜索命中子孙时，保留祖先行', async () => {
    render(<DataTable columns={base} data={tree} rowKey={(r) => r.id} getSubRows={(r) => r.kids} searchable />);
    await userEvent.type(screen.getByRole('searchbox', { name: '搜索表格' }), '林晓');
    expect(names()).toEqual(['研发部']);
    expect(screen.getByText(/共 1 条（筛选自 2 条）/)).toBeInTheDocument();
  });
});
