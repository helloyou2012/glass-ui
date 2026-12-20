import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DocPage } from '../docs/DocPage';

describe('DocPage 示例源码展开 / 收起', () => {
  it('预览一直显示，示例源码可展开收起，用法区块独立', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DocPage
        title="Button"
        description="按钮"
        demo={<button type="button">演示按钮</button>}
        demoCode={'<Button variant="glass" loading>保存中</Button>'}
        code={'import { Button } from "./components/ui";\n<Button>用法片段</Button>'}
      />,
    );

    // 默认：预览 + 独立用法，示例源码收起
    expect(screen.getByRole('button', { name: '演示按钮' })).toBeInTheDocument();
    expect(container.textContent).toContain('import { Button } from "./components/ui";');
    expect(container.textContent).not.toContain('variant="glass"');
    const expand = screen.getByRole('button', { name: '查看源码' });
    expect(expand).toHaveAttribute('aria-expanded', 'false');

    // 展开：预览仍在，显示示例自身源码，用法仍在
    await user.click(expand);
    expect(screen.getByRole('button', { name: '演示按钮' })).toBeInTheDocument();
    // 示例预览与源码在同一个卡片里
    const demoButton = screen.getByRole('button', { name: '演示按钮' });
    const collapse = screen.getByRole('button', { name: '收起源码' });
    expect(demoButton.closest('.glass')).toBe(collapse.closest('.glass'));
    expect(container.textContent).toContain('<Button variant="glass" loading>保存中</Button>');
    expect(container.textContent).toContain('import { Button } from "./components/ui";');
    expect(screen.getByRole('button', { name: '复制示例代码' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '复制代码' })).toBeInTheDocument();
    expect(collapse).toHaveAttribute('aria-expanded', 'true');

    // 收起：示例源码隐藏，预览与用法不变
    await user.click(collapse);
    expect(screen.getByRole('button', { name: '演示按钮' })).toBeInTheDocument();
    expect(container.textContent).not.toContain('variant="glass"');
    expect(container.textContent).toContain('import { Button } from "./components/ui";');
  });
});
