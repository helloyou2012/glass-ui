import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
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
    await userEvent.click(screen.getByRole('button', { name: '陈陈可' }));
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
    await userEvent.type(screen.getByRole('textbox', { name: '查找聊天记录' }), '两点');
    expect(screen.getByRole('list', { name: '查找结果' })).toHaveTextContent('下午两点过一遍');
  });
});
