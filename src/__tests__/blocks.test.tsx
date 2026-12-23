import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import Dashboard from '../blocks/dashboard';
import ListDetail from '../blocks/list-detail';
import Login from '../blocks/login';
import Settings from '../blocks/settings';
import { ToastProvider, TooltipProvider } from '../components/ui';
import { ThemeProvider } from '../lib/theme';

const wrap = (ui: ReactNode) =>
  render(
    <ThemeProvider>
      <TooltipProvider>
        <ToastProvider>{ui}</ToastProvider>
      </TooltipProvider>
    </ThemeProvider>,
  );
beforeEach(() => {
  localStorage.clear();
  document.documentElement.style.cssText = '';
});

describe('登录页', () => {
  it('空表单提交：显示邮箱与密码的校验提示，且不发请求', async () => {
    const onLogin = vi.fn();
    wrap(<Login onLogin={onLogin} />);
    await userEvent.click(screen.getByRole('button', { name: '登录' }));
    expect(await screen.findByText('请输入邮箱')).toBeInTheDocument();
    expect(screen.getByText('密码至少 6 位')).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });
  it('邮箱格式不对时给出具体提示', async () => {
    wrap(<Login onLogin={vi.fn()} />);
    await userEvent.type(screen.getByLabelText('邮箱'), 'abc');
    await userEvent.type(screen.getByLabelText('密码'), '123456');
    await userEvent.click(screen.getByRole('button', { name: '登录' }));
    expect(await screen.findByText('请输入有效的邮箱地址')).toBeInTheDocument();
  });
  it('合法输入：以表单值调用 onLogin，并弹出成功提示', async () => {
    const onLogin = vi.fn().mockResolvedValue(undefined);
    wrap(<Login onLogin={onLogin} />);
    await userEvent.type(screen.getByLabelText('邮箱'), 'me@company.com');
    await userEvent.type(screen.getByLabelText('密码'), 'secret1');
    await userEvent.click(screen.getByRole('button', { name: '登录' }));
    await waitFor(() =>
      expect(onLogin).toHaveBeenCalledWith({ email: 'me@company.com', password: 'secret1', remember: true }),
    );
    expect(await screen.findByText('登录成功')).toBeInTheDocument();
  });
  it('登录失败：表单上方显示错误，输入内容保留', async () => {
    wrap(<Login onLogin={() => Promise.reject(new Error('邮箱或密码不正确'))} />);
    await userEvent.type(screen.getByLabelText('邮箱'), 'me@company.com');
    await userEvent.type(screen.getByLabelText('密码'), 'secret1');
    await userEvent.click(screen.getByRole('button', { name: '登录' }));
    expect(await screen.findByText('邮箱或密码不正确')).toBeInTheDocument();
    expect(screen.getByLabelText('邮箱')).toHaveValue('me@company.com');
  });
  it('显示 / 隐藏密码', async () => {
    wrap(<Login onLogin={vi.fn()} />);
    const pw = screen.getByLabelText('密码');
    expect(pw).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: '显示密码' }));
    expect(pw).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: '隐藏密码' })).toBeInTheDocument();
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<Login onLogin={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('设置页', () => {
  it('通知开关可切换', async () => {
    wrap(<Settings />);
    await userEvent.click(screen.getByRole('tab', { name: '通知' }));
    const sw = screen.getByRole('switch', { name: '每日摘要' });
    expect(sw).not.toBeChecked();
    await userEvent.click(sw);
    expect(sw).toBeChecked();
  });
  it('外观：选择主色会直接改变主题变量', async () => {
    wrap(<Settings />);
    await userEvent.click(screen.getByRole('tab', { name: '外观' }));
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('');
    await userEvent.click(screen.getByRole('button', { name: '橙' }));
    expect(document.documentElement.style.getPropertyValue('--primary')).toMatch(/^#[0-9a-f]{6}$/);
  });
  it('个人资料：保存后弹出提示', async () => {
    wrap(<Settings />);
    await userEvent.click(screen.getByRole('button', { name: '保存更改' }));
    expect(await screen.findByText('资料已保存')).toBeInTheDocument();
  });
  it('删除账号需要二次确认，取消不触发', async () => {
    wrap(<Settings />);
    await userEvent.click(screen.getByRole('tab', { name: '账号' }));
    await userEvent.click(screen.getByRole('button', { name: '删除账号' }));
    const dlg = await screen.findByRole('alertdialog');
    await userEvent.click(within(dlg).getByRole('button', { name: '取消' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(screen.queryByText('账号已删除')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '删除账号' }));
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: '永久删除' }));
    expect(await screen.findByText('账号已删除')).toBeInTheDocument();
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<Settings />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('仪表盘', () => {
  it('渲染 KPI、图表与订单表格', () => {
    wrap(<Dashboard />);
    expect(screen.getByRole('region', { name: '关键指标' })).toHaveTextContent('¥128.4k');
    expect(screen.getByRole('img', { name: /折线图：访问量.*转化/ })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(1 + 5); // 表头 + 第一页 5 行
  });
  it('订单表格：搜索客户', async () => {
    wrap(<Dashboard />);
    await userEvent.type(screen.getByRole('searchbox', { name: '搜索表格' }), '周远');
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent('#1038');
  });
  it('订单表格：状态筛选', async () => {
    wrap(<Dashboard />);
    await userEvent.click(screen.getByRole('button', { name: '筛选状态' }));
    await userEvent.click(await screen.findByRole('option', { name: '待支付' }));
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(2);
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<Dashboard />);
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations();
  });
});

describe('列表详情页', () => {
  it('默认选中第一项；点另一项切换详情', async () => {
    wrap(<ListDetail />);
    expect(screen.getByRole('heading', { name: '重构登录流程' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /重构登录流程/ })).toHaveAttribute('aria-current', 'true');
    await userEvent.click(screen.getByRole('button', { name: /优化首屏加载/ }));
    expect(screen.getByRole('heading', { name: '优化首屏加载' })).toBeInTheDocument();
    expect(screen.getByText(/拆分路由/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /优化首屏加载/ })).toHaveAttribute('aria-current', 'true');
  });
  it('搜索过滤列表，无结果时给出提示', async () => {
    wrap(<ListDetail />);
    const list = () => within(screen.getByRole('list', { name: '问题列表' }));
    await userEvent.type(screen.getByRole('searchbox', { name: '搜索问题' }), '陈默');
    expect(list().getAllByRole('button')).toHaveLength(1);
    await userEvent.clear(screen.getByRole('searchbox', { name: '搜索问题' }));
    await userEvent.type(screen.getByRole('searchbox', { name: '搜索问题' }), '不存在');
    expect(list().queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByText(/没有匹配“不存在”的问题/)).toBeInTheDocument();
  });
  it('发表评论：出现在活动里，计数加一，输入框清空', async () => {
    wrap(<ListDetail />);
    await userEvent.click(screen.getByRole('tab', { name: /活动（1）/ }));
    expect(screen.getByRole('button', { name: '发表评论' })).toBeDisabled();
    await userEvent.type(screen.getByLabelText('写评论'), '我来接手这个。');
    await userEvent.click(screen.getByRole('button', { name: '发表评论' }));
    expect(screen.getByText('我来接手这个。')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /活动（2）/ })).toBeInTheDocument();
    expect(screen.getByLabelText('写评论')).toHaveValue('');
  });
  it('修改状态：列表里的徽标同步变化', async () => {
    wrap(<ListDetail />);
    const row = () => screen.getByRole('button', { name: /重构登录流程/ });
    expect(within(row()).getByText('进行中')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: /状态/ }));
    await userEvent.click(await screen.findByRole('option', { name: '已完成' }));
    expect(within(row()).getByText('已完成')).toBeInTheDocument();
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<ListDetail />);
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations();
  });
});

import { BarMeter, CardTitle, Sparkline } from '../components/ui';

describe('可访问性修复（组件级）', () => {
  it('Sparkline / BarMeter：没有 label 时对读屏隐藏，有 label 时是带名称的 img', () => {
    const { rerender } = render(
      <>
        <Sparkline data={[1, 2, 3]} />
        <BarMeter values={[0.2, 0.5]} />
      </>,
    );
    expect(screen.queryAllByRole('img')).toHaveLength(0);
    rerender(
      <>
        <Sparkline data={[1, 2, 3]} label="营收趋势" />
        <BarMeter values={[0.2, 0.5]} label="核心负载" />
      </>,
    );
    expect(screen.getByRole('img', { name: '营收趋势' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '核心负载' })).toBeInTheDocument();
  });
  it('CardTitle：可指定标题层级，默认 h3', () => {
    render(
      <>
        <CardTitle>默认</CardTitle>
        <CardTitle as="h2">二级</CardTitle>
      </>,
    );
    expect(screen.getByRole('heading', { level: 3, name: '默认' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '二级' })).toBeInTheDocument();
  });
});
