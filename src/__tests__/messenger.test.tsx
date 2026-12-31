import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Messenger from '../blocks/messenger';

describe('桌面即时通讯模板', () => {
  it('打开会话清除未读，搜索可过滤', async () => {
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: /周远/ }));
    expect(screen.getByRole('heading', { name: '周远' })).toBeInTheDocument();
    expect(screen.queryByLabelText('1 条未读')).toBeNull();
    await userEvent.type(screen.getByRole('textbox', { name: '搜索' }), '林');
    expect(screen.queryByRole('button', { name: /设计评审群/ })).toBeNull();
    expect(screen.getByRole('button', { name: /林晓/ })).toBeInTheDocument();
  });

  it('右键置顶会话，撤回自己的消息', async () => {
    render(<Messenger />);
    fireEvent.contextMenu(screen.getByRole('button', { name: /周远/ }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '置顶会话' }));
    expect(screen.getAllByRole('img', { name: '已置顶' })).toHaveLength(2);
    fireEvent.contextMenu(screen.getByText('收到，下午两点过一遍', { selector: 'p' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '撤回' }));
    expect(screen.getByText('你撤回了一条消息')).toBeInTheDocument();
  });

  it('展开群成员并发起单聊', async () => {
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '会话信息' }));
    await userEvent.click(screen.getByRole('button', { name: /陈可\s*设计师/ }));
    expect(screen.getByRole('heading', { name: '陈可' })).toBeInTheDocument();
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('发送表情和图片', async () => {
    URL.createObjectURL = () => 'blob:x';
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '表情' }));
    await userEvent.click(await screen.findByRole('button', { name: '插入表情 👍' }));
    await userEvent.keyboard('{Escape}');
    await userEvent.upload(screen.getByLabelText('选择附件'), new File(['x'], 'a.png', { type: 'image/png' }));
    await userEvent.click(screen.getByRole('button', { name: '发送' }));
    expect(await screen.findByRole('button', { name: '预览图片：a.png' })).toBeInTheDocument();
    expect(screen.getByText('👍', { selector: 'p' })).toBeInTheDocument();
  });

  it('通讯录显示好友详情，点发消息才进入聊天', async () => {
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '通讯录' }));
    expect(screen.queryByRole('textbox', { name: '消息内容' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /陈可/ }));
    expect(screen.getByText('chenke@example.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '发消息' }));
    expect(screen.getByRole('heading', { name: '陈可' })).toBeInTheDocument();
    expect(await screen.findByRole('textbox', { name: '消息内容' })).toBeInTheDocument();
  });

  it('引用回复，并在侧栏查找记录', async () => {
    render(<Messenger />);
    fireEvent.contextMenu(screen.getByText('好的，我把深色模式的稿子也带上', { selector: 'p' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '回复' }));
    expect(screen.getByRole('button', { name: '取消回复' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '会话信息' }));
    await userEvent.type(screen.getByRole('textbox', { name: '搜索群成员' }), '成员199');
    expect(screen.getByRole('list', { name: '群成员' }).children).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: '聊天记录' }));
    await userEvent.type(await screen.findByRole('textbox', { name: '搜索聊天记录' }), '两点');
    await waitFor(() => expect(screen.getByRole('list', { name: '聊天记录' })).toHaveTextContent('下午两点过一遍'));
  });

  it('建群并保留草稿', async () => {
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '发起群聊' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: '林晓' }));
    await userEvent.click(screen.getByRole('checkbox', { name: '周远' }));
    await userEvent.type(screen.getByRole('textbox', { name: '群名称' }), '发布小组');
    await userEvent.click(screen.getByRole('button', { name: '创建（2）' }));
    expect(await screen.findByRole('heading', { name: '发布小组' })).toBeInTheDocument();
  });

  it('离线发送失败可重发，并能转发', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '表情' }));
    await userEvent.click(await screen.findByRole('button', { name: '插入表情 👍' }));
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: '发送' }));
    const retry = await screen.findByRole('button', { name: '发送失败，点击重发' }, { timeout: 2000 });
    online.mockReturnValue(true);
    await userEvent.click(retry);
    expect(screen.getByText(/发送中/)).toBeInTheDocument();
    fireEvent.contextMenu(screen.getByText('收到，下午两点过一遍', { selector: 'p' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '转发' }));
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: /林晓/ }));
    expect(screen.getByRole('heading', { name: '林晓' })).toBeInTheDocument();
    online.mockRestore();
  });

  it('群文件按类型分类检索', async () => {
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '会话信息' }));
    await userEvent.click(screen.getByRole('button', { name: '图片与文件' }));
    await userEvent.click(await screen.findByRole('button', { name: '表格' }));
    const list = screen.getByRole('list', { name: '文件' });
    await waitFor(() => expect(list).toHaveTextContent('迭代排期.xlsx'));
    expect(list).not.toHaveTextContent('周报.docx');
  });

  it('聊天记录分页并按日期筛选', async () => {
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '会话信息' }));
    await userEvent.click(screen.getByRole('button', { name: '聊天记录' }));
    const list = await screen.findByRole('list', { name: '聊天记录' });
    await waitFor(() => expect(list.children).toHaveLength(30));
    await userEvent.click(screen.getByRole('button', { name: /加载更多/ }));
    await waitFor(() => expect(list.children).toHaveLength(60));
    await userEvent.click(screen.getByRole('button', { name: /全部日期/ }));
    await userEvent.click(await screen.findByRole('button', { name: '今天' }));
    await waitFor(() => expect(screen.getByRole('list', { name: '聊天记录' }).children).toHaveLength(2));
  });

  it('群详情页成员可搜索，点成员发消息', async () => {
    render(<Messenger />);
    await userEvent.click(screen.getByRole('button', { name: '通讯录' }));
    await userEvent.click(screen.getByRole('button', { name: /设计评审群/ }));
    const list = screen.getByRole('list', { name: '群成员' });
    expect(list.children).toHaveLength(50);
    await userEvent.type(screen.getByRole('textbox', { name: '搜索群成员' }), '成员150');
    expect(list.children).toHaveLength(1);
    await userEvent.click(within(list).getByRole('button'));
    expect(screen.getByRole('heading', { name: '成员150' })).toBeInTheDocument();
  });
});
