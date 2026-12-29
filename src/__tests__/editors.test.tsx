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

  it('发送后输入框保持焦点', async () => {
    const user = userEvent.setup();
    const ref = createRef<ChatComposerHandle>();
    render(<ChatComposer ref={ref} onSubmit={() => {}} />);
    const el = await box();
    ref.current?.setContent('你好');
    const send = screen.getByRole('button', { name: '发送' });
    await waitFor(() => expect(send).not.toHaveAttribute('aria-disabled', 'true'));
    await user.click(send);
    await waitFor(() => expect(el).toHaveFocus());
  });

  it('发送失败时保留内容', async () => {
    const onError = vi.fn();
    render(<ChatComposer defaultValue="草稿" onError={onError} onSubmit={() => Promise.reject(new Error('x'))} />);
    await box();
    await userEvent.click(screen.getByRole('button', { name: '发送' }));
    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(await box()).toHaveTextContent('草稿');
  });

  it('发送按钮是 28px 圆形，左侧工具按钮也是 28px', async () => {
    render(<ChatComposer onSubmit={() => {}} />);
    await box();
    const send = screen.getByRole('button', { name: '发送' });
    expect(send.className).toContain('h-7');
    expect(send.className).toContain('w-7');
    expect(send.className).toContain('rounded-full');
    const attach = screen.getByRole('button', { name: '添加附件' });
    expect(attach.className).toContain('h-7');
    expect(attach.className).toContain('w-7');
  });

  it('附件标签高度 28，左侧带文件图标，可移除', async () => {
    const user = userEvent.setup();
    render(<ChatComposer onSubmit={() => {}} />);
    await box();
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    await user.upload(input, new File(['x'], 'demo.txt', { type: 'text/plain' }));
    const list = screen.getByRole('list', { name: '附件' });
    const item = list.querySelector('li');
    expect(item).toHaveClass('h-7');
    expect(item?.querySelector('.lucide-file-text')).not.toBeNull();
    expect(list).toHaveTextContent('demo.txt');
    await user.click(screen.getByRole('button', { name: '移除 demo.txt' }));
    expect(screen.queryByRole('list', { name: '附件' })).not.toBeInTheDocument();
  });

  it('附件按文件类型显示不同图标与颜色', async () => {
    const user = userEvent.setup();
    render(<ChatComposer onSubmit={() => {}} />);
    await box();
    const input = document.querySelector('input[type=file]') as HTMLInputElement;
    await user.upload(input, [
      new File(['x'], 'photo.png', { type: 'image/png' }),
      new File(['x'], 'report.pdf', { type: 'application/pdf' }),
      new File(['x'], 'data.csv', { type: 'text/csv' }),
      new File(['x'], 'app.tsx', { type: 'text/plain' }),
    ]);
    const items = screen.getByRole('list', { name: '附件' }).querySelectorAll('li');
    const iconCls = (i: number) => items[i].querySelector(':scope > svg')?.getAttribute('class') ?? '';
    expect(iconCls(0)).toContain('lucide-file-image');
    expect(iconCls(0)).toContain('text-primary');
    expect(iconCls(1)).toContain('lucide-file-text');
    expect(iconCls(1)).toContain('text-danger');
    expect(iconCls(2)).toContain('lucide-file-spreadsheet');
    expect(iconCls(2)).toContain('text-success');
    expect(iconCls(3)).toContain('lucide-file-code');
    expect(iconCls(3)).toContain('text-primary');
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
