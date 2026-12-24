import { render, screen } from '@testing-library/react';
import { Plus } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { Button, CopyButton, Toolbar, ToolbarButton } from '../components/ui';

const cls = (name: string) => screen.getByRole('button', { name }).className;

describe('纯图标按钮是正方形', () => {
  it('Button 三个尺寸宽高一致，带文字的不受影响', () => {
    render(
      <>
        <Button size="sm" aria-label="小" icon={<Plus />} />
        <Button aria-label="中">
          <Plus />
        </Button>
        <Button icon={<Plus />}>新建</Button>
        <Button>
          <span>保存</span>
        </Button>
      </>,
    );
    expect(cls('小')).toContain('w-(--control-sm)');
    expect(cls('中')).toContain('w-(--control-md)');
    for (const n of ['新建', '保存']) expect(cls(n)).not.toContain('w-(--control');
  });

  it('ToolbarButton 与 CopyButton', () => {
    render(
      <>
        <Toolbar aria-label="t">
          <ToolbarButton aria-label="加">
            <Plus />
          </ToolbarButton>
          <ToolbarButton>文字</ToolbarButton>
        </Toolbar>
        <CopyButton value="x" />
      </>,
    );
    expect(cls('加')).toContain('w-[calc(var(--control-sm)-4px)]');
    expect(cls('文字')).toContain('px-2');
    expect(cls('复制')).toContain('size-(--control-sm)');
  });
});
