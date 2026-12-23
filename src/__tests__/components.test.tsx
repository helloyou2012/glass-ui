import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { z } from 'zod';
import {
  Alert,
  Avatar,
  Breadcrumb,
  Button,
  Checkbox,
  type Column,
  CommandPalette,
  DataTable,
  Dialog,
  FormField,
  Input,
  Pagination,
  Segmented,
  Stepper,
  Switch,
  Tabs,
  TagInput,
} from '../components/ui';
import { Highlight } from '../docs/Highlight';

const formSchema = z.object({ email: z.string().email('请输入有效的邮箱地址') });

function FormDemo({ onOk }: { onOk: (v: unknown) => void }) {
  const { control, handleSubmit } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '' },
  });
  return (
    <form onSubmit={handleSubmit(onOk)} noValidate>
      <FormField control={control} name="email" label="邮箱">
        {({ field, invalid, id }) => <Input id={id} invalid={invalid} {...field} />}
      </FormField>
      <Button type="submit">提交</Button>
    </form>
  );
}

describe('Button', () => {
  it('点击触发回调', async () => {
    const fn = vi.fn();
    render(<Button onClick={fn}>保存</Button>);
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    expect(fn).toHaveBeenCalledOnce();
  });
  it('loading 时禁用且不触发回调', async () => {
    const fn = vi.fn();
    render(
      <Button loading onClick={fn}>
        保存
      </Button>,
    );
    const b = screen.getByRole('button', { name: /保存/ });
    expect(b).toBeDisabled();
    await userEvent.click(b);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('Checkbox / Switch', () => {
  it('Checkbox 点击后切换选中状态', async () => {
    render(<Checkbox label="同意" />);
    const c = screen.getByRole('checkbox');
    expect(c).not.toBeChecked();
    await userEvent.click(c);
    expect(c).toBeChecked();
  });
  it('Switch 用空格切换，并触发 onCheckedChange', async () => {
    const fn = vi.fn();
    render(<Switch label="通知" onCheckedChange={fn} />);
    const s = screen.getByRole('switch');
    s.focus();
    await userEvent.keyboard(' ');
    expect(fn).toHaveBeenCalledWith(true, expect.anything());
  });
  it('Switch 开启时使用与轨道形成对比的前景色滑块', () => {
    render(<Switch label="通知" defaultChecked />);
    const s = screen.getByRole('switch');
    expect(s).toHaveAttribute('data-checked');
    expect(s.querySelector('span')).toHaveClass('data-[checked]:bg-primary-fg');
  });
  it('Switch 关闭态使用独立的轨道、边框和滑块变量', () => {
    render(<Switch label="通知" />);
    const s = screen.getByRole('switch');
    expect(s).not.toHaveAttribute('data-checked');
    expect(s).toHaveClass('bg-[var(--switch-off)]');
    expect(s).toHaveClass('border-[var(--switch-off-border)]');
    expect(s.querySelector('span')).toHaveClass('bg-[var(--switch-thumb-off)]');
  });
});

describe('Tabs', () => {
  const items = [
    { value: 'a', label: '概览', content: '内容A' },
    { value: 'b', label: '问题', content: '内容B' },
  ];
  it('点击切换面板', async () => {
    render(<Tabs items={items} />);
    expect(screen.getByText('内容A')).toBeVisible();
    await userEvent.click(screen.getByRole('tab', { name: '问题' }));
    expect(screen.getByText('内容B')).toBeVisible();
  });
  it('方向键移动到下一个标签', async () => {
    render(<Tabs items={items} />);
    screen.getByRole('tab', { name: '概览' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: '问题' })).toHaveFocus();
  });
});

describe('Segmented', () => {
  it('选择选项触发 onValueChange', async () => {
    const fn = vi.fn();
    render(
      <Segmented
        value="a"
        onValueChange={fn}
        options={[
          { value: 'a', label: '甲' },
          { value: 'b', label: '乙' },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: '乙' }));
    expect(fn).toHaveBeenCalledWith('b');
  });
});

describe('Dialog', () => {
  it('打开后显示标题，Esc 关闭', async () => {
    render(<Dialog trigger={<Button>打开</Button>} title="创建工作区" />);
    expect(screen.queryByText('创建工作区')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '打开' }));
    expect(await screen.findByText('创建工作区')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('创建工作区')).not.toBeInTheDocument());
  });
});

describe('Pagination / Stepper / Breadcrumb', () => {
  it('Pagination 翻页，首页时上一页禁用', async () => {
    const fn = vi.fn();
    render(<Pagination page={1} pageCount={5} onPageChange={fn} />);
    expect(screen.getByRole('button', { name: '上一页' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '3' }));
    expect(fn).toHaveBeenCalledWith(3);
  });
  it('Pagination 页数多时折叠为省略号', () => {
    render(<Pagination page={10} pageCount={20} onPageChange={() => {}} />);
    expect(screen.getAllByText('…')).toHaveLength(2);
  });
  it('Stepper 标记当前步骤', () => {
    render(<Stepper steps={[{ title: '一' }, { title: '二' }, { title: '三' }]} current={1} />);
    expect(screen.getByText('二').closest('li')).toHaveAttribute('aria-current', 'step');
  });
  it('Breadcrumb 最后一项是当前页', () => {
    render(<Breadcrumb items={[{ label: '首页', href: '/' }, { label: '详情' }]} />);
    expect(screen.getByText('详情')).toHaveAttribute('aria-current', 'page');
  });
});

describe('TagInput', () => {
  it('回车添加、去重、Backspace 删除', async () => {
    const fn = vi.fn();
    const { rerender } = render(<TagInput value={[]} onValueChange={fn} />);
    await userEvent.type(screen.getByRole('textbox'), '前端{Enter}');
    expect(fn).toHaveBeenLastCalledWith(['前端']);
    rerender(<TagInput value={['前端']} onValueChange={fn} />);
    await userEvent.type(screen.getByRole('textbox'), '前端{Enter}');
    expect(fn).toHaveBeenCalledTimes(1);
    await userEvent.type(screen.getByRole('textbox'), '{Backspace}');
    expect(fn).toHaveBeenLastCalledWith([]);
  });
});

describe('DataTable', () => {
  type R = { id: string; name: string; n: number };
  const data: R[] = [
    { id: '1', name: '乙', n: 2 },
    { id: '2', name: '甲', n: 1 },
    { id: '3', name: '丙', n: 3 },
  ];
  const columns: Column<R>[] = [
    { key: 'name', header: '名称', sortValue: (r) => r.n },
    { key: 'n', header: '数量' },
  ];
  const names = () =>
    screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.querySelectorAll('td')[1]?.textContent ?? r.querySelector('td')?.textContent);

  it('点击表头升序、再点降序', async () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} />);
    await userEvent.click(screen.getByRole('button', { name: /名称/ }));
    expect(
      screen
        .getAllByRole('row')
        .slice(1)
        .map((r) => r.querySelector('td')?.textContent),
    ).toEqual(['甲', '乙', '丙']);
    await userEvent.click(screen.getByRole('button', { name: /名称/ }));
    expect(
      screen
        .getAllByRole('row')
        .slice(1)
        .map((r) => r.querySelector('td')?.textContent),
    ).toEqual(['丙', '乙', '甲']);
    expect(names()).toBeTruthy();
  });
  it('行选择更新计数并触发回调', async () => {
    const fn = vi.fn();
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} selectable onSelectionChange={fn} />);
    await userEvent.click(screen.getAllByRole('checkbox', { name: '选择行' })[0]);
    expect(fn).toHaveBeenCalledWith(['1']);
    expect(screen.getByText(/已选 1 项/)).toBeInTheDocument();
  });
  it('空数据显示空状态', () => {
    render(<DataTable columns={columns} data={[]} rowKey={(r) => r.id} />);
    expect(screen.getByText('暂无数据')).toBeInTheDocument();
  });
});

describe('CommandPalette', () => {
  it('输入过滤，Enter 执行当前项并关闭', async () => {
    const a = vi.fn(),
      b = vi.fn(),
      close = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={close}
        items={[
          { id: 'a', label: '新建问题', onSelect: a },
          { id: 'b', label: '打开设置', onSelect: b },
        ]}
      />,
    );
    await userEvent.type(await screen.findByPlaceholderText('搜索命令…'), '设置{Enter}');
    expect(b).toHaveBeenCalledOnce();
    expect(a).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledWith(false);
  });
  it('无匹配时显示提示', async () => {
    render(
      <CommandPalette open onOpenChange={() => {}} items={[{ id: 'a', label: '新建问题', onSelect: () => {} }]} />,
    );
    await userEvent.type(await screen.findByPlaceholderText('搜索命令…'), 'zzz');
    expect(screen.getByText(/没有匹配/)).toBeInTheDocument();
  });
});

describe('FormField + zod', () => {
  it('非法输入显示错误并标记 aria-invalid，合法后提交', async () => {
    const ok = vi.fn();
    render(<FormDemo onOk={ok} />);
    await userEvent.type(screen.getByLabelText('邮箱'), 'abc');
    await userEvent.click(screen.getByRole('button', { name: '提交' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('请输入有效的邮箱地址');
    expect(screen.getByLabelText('邮箱')).toHaveAttribute('aria-invalid', 'true');
    expect(ok).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText('邮箱'), '@a.com');
    await userEvent.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => expect(ok).toHaveBeenCalled());
  });
});

describe('Highlight', () => {
  it('用 shiki 高亮字符串、关键字与组件标签', async () => {
    const code = 'import { Button } from "x"; // 注释\n<Button size={3} />';
    const { container } = render(<Highlight code={code} />);
    await waitFor(
      () => {
        const spans = [...container.querySelectorAll('span')].map((s) => s.textContent);
        expect(spans).toEqual(expect.arrayContaining(['import', '"x"', '// 注释', 'Button', '3']));
      },
      { timeout: 5000 },
    );
    expect(container.textContent).toBe(code);
  });
});

describe('无障碍（axe）', () => {
  it('基础组件无违规', async () => {
    const { container } = render(
      <main>
        <Button>保存</Button>
        <label htmlFor="name">姓名</label>
        <Input id="name" />
        <Alert title="已保存">更改已同步</Alert>
        <Breadcrumb items={[{ label: '首页', href: '/' }, { label: '详情' }]} />
        <Pagination page={2} pageCount={6} onPageChange={() => {}} />
        <Stepper steps={[{ title: '一' }, { title: '二' }]} current={0} />
        <Tabs
          items={[
            { value: 'a', label: '概览', content: 'A' },
            { value: 'b', label: '问题', content: 'B' },
          ]}
        />
        <Avatar name="林晓" />
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
