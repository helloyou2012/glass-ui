import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Markdown } from '../components/ui/markdown';
import { normalizeMath, toCsv } from '../lib/markdown-utils';

vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    parse: vi.fn(),
    render: vi.fn(async () => ({ svg: '<svg viewBox="0 0 10 10"></svg>' })),
  },
}));

describe('Markdown 富内容', () => {
  it('CSV 转义并防公式注入', () => {
    expect(toCsv([['a,b', '=1+1', '-5', 'x"y']])).toBe('"a,b",\'=1+1,-5,"x""y"');
  });
  it('转换公式定界符但不动代码', () => {
    expect(normalizeMath('\\(x\\) `\\(y\\)`')).toBe('$x$ `\\(y\\)`');
  });
  it('代码块与表格带操作按钮，表格复制为 TSV', async () => {
    const user = userEvent.setup();
    render(<Markdown>{'```ts\nconst a = 1;\n```\n\n| 名称 | 数量 |\n|---|---|\n| 苹果 | 3 |'}</Markdown>);
    expect(screen.getByRole('button', { name: '复制代码' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '下载 CSV' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '复制表格' }));
    expect(await navigator.clipboard.readText()).toBe('名称\t数量\n苹果\t3');
  });
  it('渲染公式与 mermaid', async () => {
    const { container } = render(<Markdown>{'$$\nE=mc^2\n$$\n\n```mermaid\ngraph TD; A-->B\n```'}</Markdown>);
    await waitFor(() => expect(container.querySelector('.katex')).not.toBeNull(), { timeout: 5000 });
    expect(await screen.findByRole('img', { name: 'mermaid 图表' }, { timeout: 5000 })).toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: '下载图表' });
    expect(trigger).toBeEnabled();
    await userEvent.click(trigger);
    expect(await screen.findByRole('menuitem', { name: '下载 SVG' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: '下载 PNG' })).toBeInTheDocument();
  });

  it('块可收起，操作按钮悬停显示 tooltip', async () => {
    const user = userEvent.setup();
    render(<Markdown>{'```ts\nconst a = 1;\n```'}</Markdown>);
    await user.hover(screen.getByRole('button', { name: '复制代码' }));
    expect(await screen.findByText('复制代码', {}, { timeout: 2000 })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: '收起' });
    await user.click(toggle);
    expect(screen.getByRole('button', { name: '展开' })).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(toggle.getAttribute('aria-controls') ?? '')).not.toBeVisible();
  });

  it('被截断的单元格悬停显示完整内容，未截断的不弹出', async () => {
    const user = userEvent.setup();
    const width = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.textContent === '很长的内容' ? 500 : 0;
    });
    render(<Markdown>{'| a |\n|---|\n| 很长的内容 |\n| 短 |'}</Markdown>);
    await user.hover(screen.getByText('短'));
    await user.hover(screen.getByText('很长的内容'));
    await waitFor(() => expect(screen.getAllByText('很长的内容')).toHaveLength(2), { timeout: 2000 });
    expect(screen.getAllByText('短')).toHaveLength(1);
    width.mockRestore();
  });
});
