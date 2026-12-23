import { EditorState } from '@codemirror/state';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ChatComposer, type ChatComposerHandle, Markdown, MarkdownEditor } from '../components/ui';
import { toggleLine, toggleWrap } from '../lib/markdown-commands';

const state = (doc: string, anchor = 0, head = doc.length) => EditorState.create({ doc, selection: { anchor, head } });
const apply = (s: EditorState, spec: ReturnType<typeof toggleWrap>) => s.update(spec).state;

describe('markdown 命令', () => {
  it('包裹后再次执行会还原', () => {
    const bold = apply(state('hi'), toggleWrap(state('hi'), '**'));
    expect(bold.doc.toString()).toBe('**hi**');
    expect(apply(bold, toggleWrap(bold, '**')).doc.toString()).toBe('hi');
  });
  it('对加粗文字加斜体不会拆掉加粗', () => {
    const s = state('**hi**', 2, 4);
    expect(apply(s, toggleWrap(s, '*')).doc.toString()).toBe('***hi***');
  });
  it('列表类型之间互换', () => {
    const s = state('- a\n- b');
    expect(apply(s, toggleLine(s, 'task')).doc.toString()).toBe('- [ ] a\n- [ ] b');
    expect(apply(s, toggleLine(s, 'ordered')).doc.toString()).toBe('1. a\n2. b');
  });
});

describe('Markdown', () => {
  it('不渲染原始 HTML 和危险链接', () => {
    const { container } = render(<Markdown>{'<img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))'}</Markdown>);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('a')?.getAttribute('href') ?? '').not.toContain('javascript');
  });
});

describe('MarkdownEditor', () => {
  it('工具栏修改内容并可预览', async () => {
    const onChange = vi.fn();
    render(<MarkdownEditor defaultValue="hello" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: '标题' }));
    expect(onChange).toHaveBeenLastCalledWith('## hello');
    await userEvent.click(screen.getByRole('button', { name: '预览' }));
    expect(screen.getByRole('heading', { name: 'hello' })).toBeInTheDocument();
  });
});

describe('ChatComposer', () => {
  const box = () => screen.findByRole('textbox', { name: '消息内容' });

  it('Enter 发送 Markdown 并清空', async () => {
    const onSubmit = vi.fn();
    const ref = createRef<ChatComposerHandle>();
    render(<ChatComposer ref={ref} onSubmit={onSubmit} />);
    const el = await box();
    ref.current?.setContent('**你好**');
    el.focus();
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ markdown: '**你好**', text: '你好' }));
    await waitFor(() => expect(el).toHaveTextContent(''));
  });

  it('发送失败时保留内容', async () => {
    const onError = vi.fn();
    render(<ChatComposer defaultValue="草稿" onError={onError} onSubmit={() => Promise.reject(new Error('x'))} />);
    await box();
    await userEvent.click(screen.getByRole('button', { name: '发送' }));
    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(await box()).toHaveTextContent('草稿');
  });

  it('生成中可停止；空内容不能发送', async () => {
    const onStop = vi.fn();
    const { rerender } = render(<ChatComposer onSubmit={() => {}} />);
    await box();
    expect(screen.getByRole('button', { name: '发送' })).toHaveAttribute('aria-disabled', 'true');
    rerender(<ChatComposer onSubmit={() => {}} loading onStop={onStop} />);
    await userEvent.click(screen.getByRole('button', { name: '停止生成' }));
    expect(onStop).toHaveBeenCalled();
  });
});
