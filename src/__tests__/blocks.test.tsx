import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import Audit from '../blocks/audit';
import ChatBox from '../blocks/chatbox';
import Dashboard from '../blocks/dashboard';
import ListDetail from '../blocks/list-detail';
import Login from '../blocks/login';
import Roles from '../blocks/roles';
import Settings from '../blocks/settings';
import Users from '../blocks/users';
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

describe('ChatBox 对话页', () => {
  it('初始对话包含思考过程、工具调用、引用与上下文用量', async () => {
    wrap(<ChatBox />);
    expect(screen.getByRole('heading', { name: '毛玻璃效果实现要点' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: '任务计划' })).toHaveTextContent('检索相关文档');
    for (const name of ['复制消息', '重新生成', '有帮助', '没帮助', '分享', '朗读']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
    const web = screen.getByRole('button', { name: '联网搜索' });
    expect(web).toHaveAttribute('aria-pressed', 'true');
    expect(web.className).toContain('text-primary');
    await userEvent.click(web);
    expect(web).toHaveAttribute('aria-pressed', 'false');
    expect(web.className).toContain('text-muted');
    expect(screen.getByRole('button', { name: /思考过程 · 用时 3 秒/ })).toBeInTheDocument();
    const group = screen.getByRole('button', { name: /2 个工具调用/ });
    expect(group).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(group);
    expect(await screen.findByText('web_search')).toBeInTheDocument();
    expect(screen.getByText('read_file')).toBeInTheDocument();
    await userEvent.hover(screen.getByRole('button', { name: '引用来源：2 个来源' }));
    expect(await screen.findByRole('link', { name: /backdrop-filter - CSS/ })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: '上下文用量' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: '选择模型' })).toHaveTextContent('Claude Sonnet 5.6');
  });
  it('部署确认预设以弹窗依次展示确认与澄清，期间禁用输入框', async () => {
    wrap(<ChatBox />);
    await userEvent.click(
      within(screen.getByRole('navigation', { name: '历史对话' })).getByRole('button', { name: /部署确认/ }),
    );
    expect(screen.getByRole('button', { name: '确认发布' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '取消' })).toBeInTheDocument();
    expect(screen.queryByText('使用哪套发布配置？')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '消息内容' })).toHaveAttribute('contenteditable', 'false');
    await userEvent.click(screen.getByRole('button', { name: '取消' }));
    expect(await screen.findByText('使用哪套发布配置？')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /蓝绿发布/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '跳过' }));
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: '消息内容' })).toHaveAttribute('contenteditable', 'true'),
    );
  });
  it('新对话显示提示建议，点击后提交并出现等待状态，可停止', async () => {
    wrap(<ChatBox />);
    await userEvent.click(within(screen.getByRole('complementary')).getByRole('button', { name: '新对话' }));
    expect(screen.getByText('有什么可以帮你？')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /毛玻璃效果怎么实现/ }));
    expect(screen.getByRole('button', { name: '停止生成' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('正在思考…');
    expect(screen.getByText('毛玻璃效果怎么实现？给出 CSS 示例。')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '停止生成' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '停止生成' })).not.toBeInTheDocument();
  });
  it('展开系统提示词显示 MarkdownEditor', async () => {
    wrap(<ChatBox />);
    await userEvent.click(screen.getByRole('button', { name: '系统提示词' }));
    expect(screen.getByRole('toolbar', { name: 'Markdown 格式' })).toBeInTheDocument();
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<ChatBox />);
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

describe('用户管理', () => {
  it('展示成员列表，可搜索与启停账号', async () => {
    wrap(<Users />);
    expect(screen.getByRole('heading', { name: '用户管理' })).toBeInTheDocument();
    expect(screen.getByText('linxiao@company.com')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox', { name: '搜索表格' }), '王岚');
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(1);
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('wanglan@company.com');
    const sw = screen.getByRole('switch', { name: '启用 王岚' });
    expect(sw).toBeChecked();
    await userEvent.click(sw);
    expect(sw).not.toBeChecked();
  });
  it('邀请用户弹窗提交后加入列表', async () => {
    wrap(<Users />);
    await userEvent.click(screen.getByRole('button', { name: '邀请用户' }));
    const dialog = await screen.findByRole('dialog');
    const send = within(dialog).getByRole('button', { name: '发送邀请' });
    expect(send).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText('邮箱'), 'new@company.com');
    await userEvent.click(send);
    await waitFor(() =>
      expect(
        screen
          .getAllByRole('row')
          .slice(1)
          .some((r) => r.textContent?.includes('new@company.com')),
      ).toBe(true),
    );
    expect(await screen.findByText('邀请已发送')).toBeInTheDocument();
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<Users />);
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations();
  });
});

describe('角色权限', () => {
  it('切换角色查看不同权限，勾选后可保存与重置', async () => {
    wrap(<Roles />);
    expect(screen.getByRole('checkbox', { name: /发布与下线/ })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: /访客/ }));
    const edit = screen.getByRole('checkbox', { name: /编辑内容/ });
    expect(edit).not.toBeChecked();
    await userEvent.click(edit);
    expect(edit).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: '保存更改' }));
    expect(await screen.findByText('权限已保存')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '重置' }));
    expect(screen.getByRole('checkbox', { name: /编辑内容/ })).not.toBeChecked();
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<Roles />);
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations();
  });
});

describe('审计日志', () => {
  it('展示日志，搜索、筛选、展开详情与导出', async () => {
    wrap(<Audit />);
    expect(screen.getByRole('heading', { name: '审计日志' })).toBeInTheDocument();
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(6);
    await userEvent.type(screen.getByRole('searchbox', { name: '搜索表格' }), '支付网关');
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(1);
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('林晓');
    await userEvent.clear(screen.getByRole('searchbox', { name: '搜索表格' }));
    await userEvent.click(screen.getByRole('button', { name: '筛选动作' }));
    await userEvent.click(await screen.findByRole('option', { name: '权限变更' }));
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: '筛选动作' }));
    await userEvent.click(await screen.findByRole('option', { name: '全部' }));
    await userEvent.click(screen.getAllByRole('button', { name: '展开详情' })[0]);
    expect(await screen.findByText(/新增权限：发布与下线/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '导出日志' }));
    expect(await screen.findByText('日志已导出')).toBeInTheDocument();
  });
  it('axe 无违规', async () => {
    const { container } = wrap(<Audit />);
    expect(await axe(container, { rules: { 'color-contrast': { enabled: false } } })).toHaveNoViolations();
  });
});
