import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BarChart, Calendar, type Column, DataTable, DonutChart, LineChart } from '../components/ui';

describe('Calendar 键盘网格导航', () => {
  it('方向键、Home / End、PageUp / PageDown 移动焦点并切换月份', async () => {
    const user = userEvent.setup();
    render(<Calendar value={new Date(2025, 0, 15)} />);
    const day = (y: number, m: number, d: number) => screen.getByRole('button', { name: `${y}年${m}月${d}日` });

    const start = day(2025, 1, 15);
    expect(start).toHaveAttribute('tabindex', '0');
    start.focus();

    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(day(2025, 1, 16)).toHaveFocus());
    expect(day(2025, 1, 16)).toHaveAttribute('tabindex', '0');
    expect(start).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(day(2025, 1, 23)).toHaveFocus());

    await user.keyboard('{Home}');
    await waitFor(() => expect(day(2025, 1, 20)).toHaveFocus());

    await user.keyboard('{End}');
    await waitFor(() => expect(day(2025, 1, 26)).toHaveFocus());

    await user.keyboard('{PageDown}');
    await waitFor(() => expect(day(2025, 2, 26)).toHaveFocus());
    expect(screen.getByText('2025 年 2 月')).toBeInTheDocument();

    await user.keyboard('{PageUp}');
    await waitFor(() => expect(day(2025, 1, 26)).toHaveFocus());

    await user.keyboard('{Shift>}{PageDown}{/Shift}');
    await waitFor(() => expect(day(2026, 1, 26)).toHaveFocus());
  });

  it('禁用日期不会被键盘移入', async () => {
    const user = userEvent.setup();
    render(<Calendar value={new Date(2025, 0, 15)} min={new Date(2025, 0, 15)} />);
    const d15 = screen.getByRole('button', { name: '2025年1月15日' });
    d15.focus();
    await user.keyboard('{ArrowLeft}');
    expect(d15).toHaveFocus();
  });
});

describe('DataTable aria-sort', () => {
  type Row = { id: string; n: number };
  const columns: Column<Row>[] = [
    { key: 'n', header: '数量', sortValue: (r) => r.n },
    { key: 'name', header: '名称' },
  ];
  it('排序状态同步到表头 aria-sort', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={[
          { id: '1', n: 2 },
          { id: '2', n: 1 },
        ]}
        rowKey={(r) => r.id}
      />,
    );
    const th = () => screen.getByRole('columnheader', { name: /数量/ });
    const btn = () => screen.getByRole('button', { name: /数量/ });

    expect(th()).toHaveAttribute('aria-sort', 'none');
    await user.click(btn());
    expect(th()).toHaveAttribute('aria-sort', 'ascending');
    await user.click(btn());
    expect(th()).toHaveAttribute('aria-sort', 'descending');
    await user.click(btn());
    expect(th()).toHaveAttribute('aria-sort', 'none');
    expect(screen.getByRole('columnheader', { name: '名称' })).not.toHaveAttribute('aria-sort');
  });
});

describe('Chart 文字替代', () => {
  it('BarChart 提供数据摘要', () => {
    render(
      <BarChart
        data={[
          { label: '周一', value: 12 },
          { label: '周二', value: 19 },
        ]}
      />,
    );
    expect(screen.getByRole('img', { name: '柱状图：周一 12，周二 19' })).toBeInTheDocument();
  });

  it('LineChart 提供每个系列的数据摘要', () => {
    render(
      <LineChart
        labels={['00:00', '04:00']}
        series={[
          { name: 'CPU', data: [38, 36] },
          { name: 'GPU', data: [34, 33] },
        ]}
      />,
    );
    expect(
      screen.getByRole('img', { name: '折线图：CPU（00:00 38，04:00 36）；GPU（00:00 34，04:00 33）' }),
    ).toBeInTheDocument();
  });

  it('DonutChart 提供占比摘要', () => {
    render(
      <DonutChart
        data={[
          { label: '进行中', value: 42 },
          { label: '已完成', value: 58 },
        ]}
      />,
    );
    expect(screen.getByRole('img', { name: '环形图：进行中 42（42%），已完成 58（58%）' })).toBeInTheDocument();
  });
});
