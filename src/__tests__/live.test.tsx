import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it } from 'vitest';
import * as UI from '../components/ui';
import { canEval, compile } from '../docs/live';

const scope = { ...UI, useState: React.useState };

describe('Playground 编译器', () => {
  it('当前环境允许 eval', () => expect(canEval()).toBe(true));
  it('function Demo + hooks + 组件', async () => {
    const C = await compile(
      `function Demo() { const [n, setN] = useState(1); return <Button onClick={() => setN(n + 1)}>点了 {n} 次</Button>; }`,
      scope,
    );
    render(<C />);
    expect(screen.getByRole('button', { name: '点了 1 次' })).toBeInTheDocument();
  });
  it('只写 JSX 时自动包成组件', async () => {
    const C = await compile(`<Badge tone="green">已完成</Badge>`, scope);
    render(<C />);
    expect(screen.getByText('已完成')).toBeInTheDocument();
  });
  it('忽略 import 语句（单行与多行），支持 TypeScript 类型标注', async () => {
    const C = await compile(
      `import { Button } from "../components/ui";
import {
  Badge,
} from "../components/ui";
function Demo() { const x: number = 3; return <Badge>{x}</Badge>; }`,
      scope,
    );
    render(<C />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });
  it('语法错误抛出异常，不影响调用方', async () => {
    await expect(compile(`function Demo() { return <Button> }`, scope)).rejects.toThrow();
  });
  it('没有 Demo 时给出明确提示', async () => {
    await expect(compile(`const a = 1;`, scope)).rejects.toThrow(/Demo/);
  });
});

import { scope as pgScope, presets } from '../docs/playground';

describe('Playground 预设示例', () => {
  for (const p of presets) {
    it(`「${p.label}」能编译并渲染`, async () => {
      const C = await compile(p.code, pgScope);
      const { container } = render(
        <UI.TooltipProvider>
          <UI.ToastProvider>
            <C />
          </UI.ToastProvider>
        </UI.TooltipProvider>,
      );
      expect(container.firstChild).not.toBeNull();
    });
  }
});
