import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Grid, OtpInput, Rating, ResizablePanels, Stack, Tree } from '../components/ui';

const nodes = [
  {
    id: 'src',
    label: 'src',
    children: [
      { id: 'app', label: 'App.tsx' },
      { id: 'lib', label: 'lib', children: [{ id: 'cn', label: 'cn.ts' }] },
    ],
  },
  { id: 'readme', label: 'README.md' },
];

function OtpWrap({ done }: { done: (v: string) => void }) {
  const [v, setV] = useState('');
  return <OtpInput length={4} value={v} onValueChange={setV} onComplete={done} />;
}

describe('Tree', () => {
  it('→ 展开、↓ 移动、← 收起，Enter 选择', async () => {
    const onSelect = vi.fn();
    render(<Tree nodes={nodes} onSelect={onSelect} />);
    expect(screen.queryByText('App.tsx')).not.toBeInTheDocument();
    screen.getAllByRole('treeitem')[0].focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('App.tsx')).toBeInTheDocument();
    expect(screen.getAllByRole('treeitem')[0]).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('treeitem', { name: 'App.tsx' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith('app');
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('treeitem', { name: 'src' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.queryByText('App.tsx')).not.toBeInTheDocument();
  });
});

describe('OtpInput', () => {
  it('逐位输入并自动跳格，填满后触发 onComplete', async () => {
    const done = vi.fn();
    render(<OtpWrap done={done} />);
    await userEvent.click(screen.getByLabelText('第 1 位'));
    await userEvent.keyboard('1234');
    expect(done).toHaveBeenCalledWith('1234');
    expect(screen.getByLabelText('第 4 位')).toHaveValue('4');
  });
  it('粘贴整串、过滤非数字', async () => {
    const done = vi.fn();
    render(<OtpWrap done={done} />);
    await userEvent.click(screen.getByLabelText('第 1 位'));
    await userEvent.paste('12a3-4');
    expect(done).toHaveBeenCalledWith('1234');
  });
  it('Backspace 回退到上一格', async () => {
    render(<OtpWrap done={() => {}} />);
    await userEvent.click(screen.getByLabelText('第 1 位'));
    await userEvent.keyboard('12{Backspace}{Backspace}');
    expect(screen.getByLabelText('第 1 位')).toHaveValue('');
    expect(screen.getByLabelText('第 1 位')).toHaveFocus();
  });
});

describe('Rating', () => {
  it('点击设置评分，再点同一颗取消', async () => {
    const fn = vi.fn();
    const { rerender } = render(<Rating value={0} onValueChange={fn} />);
    await userEvent.click(screen.getByRole('radio', { name: '4 星' }));
    expect(fn).toHaveBeenLastCalledWith(4);
    rerender(<Rating value={4} onValueChange={fn} />);
    await userEvent.click(screen.getByRole('radio', { name: '4 星' }));
    expect(fn).toHaveBeenLastCalledWith(0);
  });
  it('只读时不可点击', () => {
    render(<Rating value={3} readOnly />);
    expect(screen.getByRole('radio', { name: '1 星' })).toBeDisabled();
  });
});

describe('ResizablePanels', () => {
  it('方向键调整相邻面板占比，且不低于最小值', async () => {
    render(
      <ResizablePanels defaultSizes={[50, 50]} minSize={20}>
        <div>左</div>
        <div>右</div>
      </ResizablePanels>,
    );
    const sep = screen.getByRole('separator');
    sep.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(sep).toHaveAttribute('aria-valuenow', '52');
    for (let i = 0; i < 30; i++) await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(sep).toHaveAttribute('aria-valuenow', '80');
  });
});

describe('Stack / Grid', () => {
  it('gap 以 4px 为单位', () => {
    render(
      <>
        <Stack data-testid="s" gap={3} direction="row" />
        <Grid data-testid="g" cols={3} gap={2} />
      </>,
    );
    expect(screen.getByTestId('s')).toHaveStyle({ display: 'flex', flexDirection: 'row', gap: '12px' });
    expect(screen.getByTestId('g')).toHaveStyle({
      display: 'grid',
      gap: '8px',
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    });
  });
});

describe('无障碍（axe）', () => {
  it('Tree / Rating / OtpInput / Resizable 无违规', async () => {
    const { container } = render(
      <main>
        <Tree nodes={nodes} defaultExpanded={['src']} />
        <Rating value={2} />
        <OtpInput value="12" onValueChange={() => {}} />
        <ResizablePanels>
          <div>左</div>
          <div>右</div>
        </ResizablePanels>
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
