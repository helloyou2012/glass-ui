import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ThemeDoc from '../docs/theme';
import { ThemeProvider } from '../lib/theme';

const root = () => document.documentElement.style;
const setup = () =>
  render(
    <ThemeProvider>
      <ThemeDoc />
    </ThemeProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  root().cssText = '';
});

describe('主题定制器', () => {
  it('选择主色：写入 CSS 变量、生成导出代码并持久化；选回蓝色则清除覆盖', async () => {
    setup();
    expect(root().getPropertyValue('--primary')).toBe('');
    await userEvent.click(screen.getByRole('button', { name: '主色 紫' }));
    expect(root().getPropertyValue('--primary')).toMatch(/^#[0-9a-f]{6}$/);
    expect(root().getPropertyValue('--solid')).toMatch(/^#[0-9a-f]{6}$/);
    expect(screen.getByRole('button', { name: '主色 紫' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.body.textContent).toContain('--primary:');
    const saved = localStorage.getItem('glass-custom');
    expect(saved).not.toBeNull();
    if (!saved) throw new Error('Expected the selected theme to be persisted');
    expect(JSON.parse(saved).accent).toBe('#7c5cf5');
    await userEvent.click(screen.getByRole('button', { name: '主色 蓝' }));
    expect(root().getPropertyValue('--primary')).toBe('');
  });
  it('圆角与密度：改变对应变量', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: '圆润' }));
    expect(root().getPropertyValue('--radius-lg')).toBe('0.8rem');
    await userEvent.click(screen.getByRole('button', { name: '紧凑' }));
    expect(root().getPropertyValue('--control-md')).toBe('28px');
    await userEvent.click(screen.getByRole('button', { name: '宽松（触屏）' }));
    expect(root().getPropertyValue('--control-md')).toBe('44px');
  });
  it('滑块方向键调整玻璃不透明度', async () => {
    setup();
    const [opacity] = screen.getAllByRole('slider');
    opacity.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(root().getPropertyValue('--k-opacity')).toBe('1.05');
  });
  it('恢复默认：清除全部覆盖', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: '主色 绿' }));
    await userEvent.click(screen.getByRole('button', { name: '圆润' }));
    await userEvent.click(screen.getByRole('button', { name: /恢复默认/ }));
    for (const k of ['--primary', '--solid', '--radius-lg']) expect(root().getPropertyValue(k)).toBe('');
  });
  it('刷新后恢复已保存的定制', () => {
    localStorage.setItem(
      'glass-custom',
      JSON.stringify({ accent: '#d6336c', radius: 'sharp', density: 'compact', opacity: 1, blur: 1 }),
    );
    setup();
    expect(root().getPropertyValue('--primary')).toMatch(/^#[0-9a-f]{6}$/);
    expect(root().getPropertyValue('--control-sm')).toBe('24px');
  });
});
