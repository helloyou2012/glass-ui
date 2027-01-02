import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Markdown } from '../components/ui/markdown';
import { highlightCode } from '../lib/highlight';
import { splitCode } from '../lib/markdown-code';
import { holdIncompleteMath } from '../lib/markdown-prepare';
import { completeMarkdown, splitBlocks } from '../lib/markdown-stream';
import { normalizeMath } from '../lib/markdown-utils';

describe('流式 Markdown', () => {
  it('分块时保持代码块、列表和公式完整', () => {
    const source = '# a\n\n```\nx\n\ny\n```\n\n1. a\n\n2. b\n\n$$\nx\n\ny\n$$\n\n尾';
    const blocks = splitBlocks(source);
    expect(blocks.join('')).toBe(source);
    expect(blocks).toHaveLength(5);
    expect(splitBlocks('脚注[^1]\n\n[^1]: x')).toHaveLength(1);
    expect(splitBlocks('脚注[^1]\n\n下一段')).toHaveLength(2);
  });
  it('remend 补全未闭合语法', () => {
    expect(completeMarkdown('```ts\nconst a')).toEqual({ text: '```ts\nconst a', openFence: true });
    expect(completeMarkdown('这是 **粗').text).toBe('这是 **粗**');
    expect(completeMarkdown('看 [文档](https://a').text).toBe('看 [文档](streamdown:incomplete-link)');
  });
  it('链接与图片占位，生成中禁用操作', () => {
    const { rerender } = render(<Markdown streaming>{'![图](https://x'}</Markdown>);
    expect(screen.getByRole('img', { name: '图片加载中' })).toBeInTheDocument();
    rerender(<Markdown streaming>{'```ts\nconst a'}</Markdown>);
    expect(screen.getByRole('button', { name: '下载代码' })).toBeDisabled();
    rerender(<Markdown>{'```ts\nconst a\n```'}</Markdown>);
    expect(screen.getByRole('button', { name: '下载代码' })).toBeEnabled();
  });
  it('中文标点旁的加粗能正确解析', () => {
    const { container } = render(<Markdown>{'**注意。**后文'}</Markdown>);
    expect(container.querySelector('strong')?.textContent).toBe('注意。');
  });
  it('增量高亮与整段高亮结果一致', async () => {
    const code = '/* 注释\n跨行 */\nconst a = `x\ny`;\nconsole.log(a)';
    let step = await highlightCode(code.slice(0, 6), 'tsx');
    for (let n = 12; n < code.length + 6; n += 6) step = await highlightCode(code.slice(0, n), 'tsx', step);
    const full = await highlightCode(code, 'tsx');
    const flat = (r: typeof full) => r?.tokens.map((l) => l.map((t) => `${t.content}|${t.color}`));
    expect(flat(step)).toEqual(flat(full));
  });
  it('未闭合的图表显示源码，结束后不再有光标', () => {
    const { container, rerender } = render(<Markdown streaming>{'说明\n\n```mermaid\ngraph TD; A-->B'}</Markdown>);
    expect(screen.queryByRole('button', { name: '下载图表' })).toBeNull();
    expect(screen.getByRole('button', { name: '复制代码' })).toBeInTheDocument();
    const first = container.querySelector('p');
    rerender(<Markdown>{'说明\n\n```mermaid\ngraph TD; A-->B\n```'}</Markdown>);
    expect(container.querySelector('.gl-streaming')).toBeNull();
    // 已完结的块没有重新挂载
    expect(container.querySelector('p')).toBe(first);
    expect(screen.getByRole('button', { name: '下载图表' })).toBeInTheDocument();
  });

  it('ts、js、py 等别名也能高亮', async () => {
    for (const lang of ['ts', 'typescript', 'js', 'py', 'sh']) {
      const result = await highlightCode('const a = "x"', lang);
      expect(result?.tokens[0].length).toBeGreaterThan(0);
    }
    expect(await highlightCode('x', 'unknown')).toBeNull();
  });
});

describe('已完成内容在流式中保持不变', () => {
  const first = '[链接][r]\n\n[r]: https://example.com\n\n脚注[^a]\n\n```mermaid\ngraph TD; A-->B\n```\n\n';
  const open = '```mermaid\ngraph LR; C-->D';

  it('第二个图表流式输出时，第一个仍是图表', () => {
    render(<Markdown streaming>{first + open}</Markdown>);
    expect(screen.getAllByRole('button', { name: '下载图表' })).toHaveLength(1);
    expect(screen.getByRole('link', { name: '链接' })).toHaveAttribute('href', 'https://example.com');
  });
  it('脚注定义到达、退回整段解析时也一样', () => {
    render(<Markdown streaming>{`${first}[^a]: 说明\n\n${open}`}</Markdown>);
    expect(screen.getAllByRole('button', { name: '下载图表' })).toHaveLength(1);
  });
});

describe('流式稳定性', () => {
  it('未写完的行内公式隐藏，块公式显示加载占位，金额不受影响', () => {
    expect(holdIncompleteMath('行内 $e^{i')).toBe('行内 ');
    expect(holdIncompleteMath('行内 \\(x_')).toBe('行内 ');
    for (const s of ['价格 $5', '`$$` 代码', '$$\nx\n$$']) expect(holdIncompleteMath(s)).toBe(s);
    const { container } = render(<Markdown streaming>{'前文\n\n$$\n\\int_{'}</Markdown>);
    expect(screen.getByRole('status', { name: '公式加载中' })).toBeInTheDocument();
    expect(container.textContent).toBe('前文');
  });
  it('脚注定义到达时，已渲染的图片不重新挂载', () => {
    const head = '脚注[^a]\n\n![图](https://example.com/a.png)\n\n结尾';
    const { container, rerender } = render(<Markdown streaming>{head}</Markdown>);
    const img = container.querySelector('img');
    rerender(<Markdown streaming>{`${head}\n\n[^a]: 说明文字`}</Markdown>);
    rerender(<Markdown>{`${head}\n\n[^a]: 说明文字`}</Markdown>);
    expect(container.querySelector('img')).toBe(img);
    expect(screen.getByRole('region', { name: '脚注' })).toHaveTextContent('说明文字');
  });
});

describe('光标与图片', () => {
  it('光标紧跟末尾内容', () => {
    const cases: [string, string][] = [
      ['段落', 'p'],
      ['- a\n- 末项', 'li:last-child'],
      ['> 引用', 'blockquote p'],
      ['## 标题', 'h2'],
      ['| a | b |\n|---|---|\n| 1 |', 'tbody td:first-child .gl-cell'],
      ['```ts\nconst a', 'pre code'],
    ];
    for (const [source, selector] of cases) {
      const { container, unmount } = render(<Markdown streaming>{source}</Markdown>);
      expect(container.querySelectorAll('.gl-caret'), source).toHaveLength(1);
      expect(container.querySelector(`${selector} .gl-caret`), source).not.toBeNull();
      unmount();
    }
  });
  it('加载后记住尺寸并可预览，失败可重试', () => {
    const md = '![图](https://example.com/size.png)';
    const first = render(<Markdown>{md}</Markdown>);
    const img = first.container.querySelector('img') as HTMLImageElement;
    Object.defineProperties(img, { naturalWidth: { value: 480 }, naturalHeight: { value: 140 } });
    fireEvent.load(img);
    first.unmount();
    const { container } = render(<Markdown>{md}</Markdown>);
    expect(container.querySelector('img')).toHaveAttribute('height', '140');
    expect(screen.getByRole('button', { name: '预览图片：图' })).toBeInTheDocument();
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument();
  });
});

describe('代码里出现 ``` 时', () => {
  const source = "甲[^a]\n\n```ts\nif (line.startsWith('```')) x();\n```\n\n乙[^b] \\(y\\)\n\n[^a]: 注一\n[^b]: 注二";

  it('切分拼回原文，代码与正文不串位', () => {
    const parts = splitCode(source);
    expect(parts.join('')).toBe(source);
    expect(parts.filter((_, i) => i % 2)).toHaveLength(1);
  });
  it('脚注依次编号并全部列出', () => {
    for (const streaming of [false, true]) {
      const { container, unmount } = render(<Markdown streaming={streaming}>{source}</Markdown>);
      expect([...container.querySelectorAll('sup')].map((s) => s.textContent)).toEqual(['1', '2']);
      expect(container.querySelectorAll('.footnotes li')).toHaveLength(2);
      unmount();
    }
    expect(normalizeMath(source)).toContain('$y$');
  });

  it('脚注带返回图标，点击回到正文引用', () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const { container } = render(<Markdown>{'甲[^a]\n\n[^a]: 注一'}</Markdown>);
    fireEvent.click(screen.getByRole('link', { name: '返回正文引用 1' }));
    expect(scroll.mock.instances[0]).toBe(container.querySelector('#fnref-1'));
  });
});
