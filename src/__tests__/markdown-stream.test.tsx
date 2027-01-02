import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Markdown } from '../components/ui/markdown';
import { completeMarkdown, splitBlocks } from '../lib/markdown-stream';

describe('流式 Markdown', () => {
  it('分块时保持代码块与列表完整', () => {
    expect(splitBlocks('# a\n\n```\nx\n\ny\n```\n\n1. a\n\n2. b\n\n尾')).toHaveLength(4);
    expect(splitBlocks('脚注[^1]\n\n[^1]: x')).toHaveLength(1);
  });
  it('补全未闭合语法', () => {
    expect(completeMarkdown('```ts\nconst a')).toEqual({ text: '```ts\nconst a\n```', openFence: true });
    expect(completeMarkdown('这是 **粗').text).toBe('这是 **粗**');
    expect(completeMarkdown('看 [文档](https://a').text).toBe('看 文档');
    expect(completeMarkdown('a **').text).toBe('a ');
    expect(completeMarkdown('运行 `npm').text).toBe('运行 `npm`');
  });
  it('未闭合的图表显示源码，结束后不再有光标', () => {
    const { container, rerender } = render(<Markdown streaming>{'说明\n\n```mermaid\ngraph TD; A-->B'}</Markdown>);
    expect(screen.queryByRole('button', { name: '下载 PNG' })).toBeNull();
    expect(screen.getByRole('button', { name: '复制代码' })).toBeInTheDocument();
    const first = container.querySelector('p');
    rerender(<Markdown>{'说明\n\n```mermaid\ngraph TD; A-->B\n```'}</Markdown>);
    expect(container.querySelector('.gl-streaming')).toBeNull();
    // 已完结的块没有重新挂载
    expect(container.querySelector('p')).toBe(first);
    expect(screen.getByRole('button', { name: '下载 PNG' })).toBeInTheDocument();
  });
});
