import { render, screen } from '@testing-library/react';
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
});
