import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import {
  ColorPickerPanel,
  type Column,
  DataTable,
  Kanban,
  type KanbanItems,
  moveCard,
  SortableList,
} from '../components/ui';
import { hexToHsv, hsvToHex, isHex } from '../lib/color';

function ColorPickerWrap({ onChange }: { onChange: (v: string) => void }) {
  const [v, setV] = useState('#ff0000');
  return (
    <ColorPickerPanel
      value={v}
      onValueChange={(x) => {
        setV(x);
        onChange(x);
      }}
    />
  );
}

describe('color 工具', () => {
  it('hex ↔ hsv 往返一致', () => {
    for (const c of ['#3d6bf5', '#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000', '#808080', '#e5484d'])
      expect(hsvToHex(hexToHsv(c))).toBe(c);
  });
  it('随机 500 个颜色往返无损', () => {
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 500; i++) {
      const hex = `#${Array.from({ length: 3 }, () =>
        Math.floor(rnd() * 256)
          .toString(16)
          .padStart(2, '0'),
      ).join('')}`;
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    }
  });
  it('支持 3 位简写，并校验格式', () => {
    expect(hsvToHex(hexToHsv('#f00'))).toBe('#ff0000');
    expect(isHex('#abc')).toBe(true);
    expect(isHex('#abcd')).toBe(false);
    expect(isHex('red')).toBe(false);
  });
});

describe('ColorPickerPanel', () => {
  it('色相条方向键改变颜色', async () => {
    const fn = vi.fn();
    render(<ColorPickerWrap onChange={fn} />);
    screen.getByRole('slider', { name: '色相' }).focus();
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(fn).toHaveBeenLastCalledWith(hsvToHex({ h: 15, s: 1, v: 1 }));
  });
  it('面板方向键调整明度', async () => {
    const fn = vi.fn();
    render(<ColorPickerWrap onChange={fn} />);
    screen.getByRole('slider', { name: '饱和度与明度' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(fn).toHaveBeenLastCalledWith(hsvToHex({ h: 0, s: 1, v: 0.99 }));
  });
  it('输入合法十六进制生效，非法时标记错误', async () => {
    const fn = vi.fn();
    render(<ColorPickerWrap onChange={fn} />);
    const input = screen.getByLabelText('十六进制颜色');
    await userEvent.clear(input);
    await userEvent.type(input, '#00ff00');
    expect(fn).toHaveBeenLastCalledWith('#00ff00');
    await userEvent.clear(input);
    await userEvent.type(input, '#zz');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });
  it('输入过程中不会改写文本；3 位简写在失焦时展开；非法输入失焦后还原', async () => {
    const fn = vi.fn();
    render(<ColorPickerWrap onChange={fn} />);
    const input = screen.getByLabelText('十六进制颜色') as HTMLInputElement;
    await userEvent.clear(input);
    await userEvent.type(input, '#0f0');
    expect(input.value).toBe('#0f0');
    expect(fn).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(input.value).toBe('#00ff00');
    expect(fn).toHaveBeenLastCalledWith('#00ff00');
    await userEvent.clear(input);
    await userEvent.type(input, '#zz');
    await userEvent.tab();
    expect(input.value).toBe('#00ff00');
  });
  it('点击预设色', async () => {
    const fn = vi.fn();
    render(<ColorPickerWrap onChange={fn} />);
    await userEvent.click(screen.getByRole('button', { name: '#1f9d55' }));
    expect(fn).toHaveBeenLastCalledWith('#1f9d55');
  });
});

describe('moveCard（看板移动逻辑）', () => {
  const card = (id: string) => ({ id, title: id });
  const base = (): KanbanItems => ({ todo: [card('a'), card('b'), card('c')], doing: [card('d')], done: [] });
  const ids = (items: KanbanItems, col: string) => items[col].map((c) => c.id);

  it('同列：重新排序', () => {
    expect(ids(moveCard(base(), 'a', 'c'), 'todo')).toEqual(['b', 'c', 'a']);
    expect(ids(moveCard(base(), 'c', 'a'), 'todo')).toEqual(['c', 'a', 'b']);
  });
  it('跨列：插入到目标卡片之前的位置', () => {
    const r = moveCard(base(), 'b', 'd');
    expect(ids(r, 'todo')).toEqual(['a', 'c']);
    expect(ids(r, 'doing')).toEqual(['b', 'd']);
  });
  it('拖到空列（以列 id 为目标）：放到末尾', () => {
    const r = moveCard(base(), 'a', 'done');
    expect(ids(r, 'done')).toEqual(['a']);
    expect(ids(r, 'todo')).toEqual(['b', 'c']);
  });
  it('拖到自己身上或未知目标：不变', () => {
    const b = base();
    expect(moveCard(b, 'a', 'a')).toBe(b);
    expect(moveCard(b, 'a', 'nope')).toBe(b);
  });
  it('不丢卡片、不重复', () => {
    const r = moveCard(moveCard(base(), 'a', 'done'), 'd', 'b');
    expect(
      Object.values(r)
        .flat()
        .map((c) => c.id)
        .sort(),
    ).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('Kanban / SortableList 渲染与无障碍', () => {
  it('渲染各列卡片与计数，axe 无违规', async () => {
    const items: KanbanItems = { todo: [{ id: 'a', title: '写文档' }], doing: [] };
    const { container } = render(
      <main>
        <Kanban
          columns={[
            { id: 'todo', title: '待办' },
            { id: 'doing', title: '进行中' },
          ]}
          items={items}
          onItemsChange={() => {}}
        />
      </main>,
    );
    const todo = screen.getByRole('region', { name: '待办' });
    expect(within(todo).getByText('写文档')).toBeInTheDocument();
    expect(screen.getByText('拖到这里')).toBeInTheDocument();
    expect(await axe(container, { rules: { 'aria-allowed-role': { enabled: false } } })).toHaveNoViolations();
  });
  it('SortableList 每项有可访问的拖动手柄', () => {
    render(
      <SortableList
        items={[
          { id: '1', content: '一' },
          { id: '2', content: '二' },
        ]}
        onItemsChange={() => {}}
      />,
    );
    expect(screen.getAllByRole('button', { name: '拖动排序' })).toHaveLength(2);
  });
});

describe('DataTable 筛选与虚拟滚动', () => {
  type R = { id: string; name: string; team: string };
  const data: R[] = [
    { id: '1', name: '林晓', team: '前端' },
    { id: '2', name: '陈默', team: '后端' },
    { id: '3', name: '王岚', team: '前端' },
    { id: '4', name: '赵宁', team: '设计' },
  ];
  const columns: Column<R>[] = [
    { key: 'name', header: '姓名', filter: 'text' },
    { key: 'team', header: '团队', filter: 'select' },
  ];
  const bodyRows = () => screen.getAllByRole('row').filter((r) => r.querySelector('td:not([colspan])'));

  it('表头有筛选图标，没有 filter 的列没有', () => {
    render(<DataTable columns={[...columns, { key: 'id', header: '编号' }]} data={data} rowKey={(r) => r.id} />);
    expect(screen.getByRole('button', { name: '筛选姓名' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '筛选团队' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '筛选编号' })).not.toBeInTheDocument();
  });
  it('文本筛选：点图标弹出输入框，包含匹配、不区分大小写，图标高亮，并显示筛选计数', async () => {
    render(
      <DataTable
        columns={[{ key: 'name', header: '姓名', filter: 'text' }]}
        data={[{ name: 'Alice' }, { name: 'Bob' }, { name: 'alina' }]}
        rowKey={(r) => r.name}
      />,
    );
    const trigger = screen.getByRole('button', { name: '筛选姓名' });
    expect(trigger).not.toHaveAttribute('data-active');
    await userEvent.click(trigger);
    await userEvent.type(await screen.findByLabelText('姓名关键词'), 'ali');
    expect(bodyRows()).toHaveLength(2);
    expect(screen.getByText(/共 2 条（筛选自 3 条）/)).toBeInTheDocument();
    expect(trigger).toHaveAttribute('data-active');
  });
  it('筛选无结果显示空状态；清除筛选后恢复', async () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} />);
    await userEvent.click(screen.getByRole('button', { name: '筛选姓名' }));
    await userEvent.type(await screen.findByLabelText('姓名关键词'), '不存在');
    expect(screen.getByText('暂无数据')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: /清除筛选（1）/ }));
    expect(bodyRows()).toHaveLength(4);
    expect(screen.queryByRole('button', { name: /清除筛选/ })).not.toBeInTheDocument();
  });
  it('下拉筛选：弹窗里列出该列取值，选中后关闭并过滤', async () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} />);
    await userEvent.click(screen.getByRole('button', { name: '筛选团队' }));
    const list = await screen.findByRole('listbox', { name: '团队选项' });
    expect(
      within(list)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['全部', '前端', '后端', '设计']);
    expect(within(list).getByRole('option', { name: '全部' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(within(list).getByRole('option', { name: '前端' }));
    expect(bodyRows()).toHaveLength(2);
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: '筛选团队' })).toHaveAttribute('data-active');
  });
  it('表格上方的搜索框：跨列匹配，并可与列筛选叠加', async () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} searchable />);
    const search = screen.getByRole('searchbox', { name: '搜索表格' });
    await userEvent.type(search, '设计');
    expect(bodyRows()).toHaveLength(1);
    await userEvent.clear(search);
    await userEvent.type(search, '前端');
    expect(bodyRows()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: '筛选姓名' }));
    await userEvent.type(await screen.findByLabelText('姓名关键词'), '林');
    expect(bodyRows()).toHaveLength(1);
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: /清除筛选（2）/ }));
    expect(search).toHaveValue('');
    expect(bodyRows()).toHaveLength(4);
  });
  it('搜索框位于表格上方，toolbar 插槽在其右侧', () => {
    render(
      <DataTable
        columns={columns}
        data={data}
        rowKey={(r) => r.id}
        searchable={{ placeholder: '搜索成员' }}
        toolbar={<button type="button">新建</button>}
      />,
    );
    const search = screen.getByPlaceholderText('搜索成员');
    expect(search.compareDocumentPosition(screen.getByRole('table')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('button', { name: '新建' })).toBeInTheDocument();
  });
  it('没有 searchable 时不显示搜索框', () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} />);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  const big = Array.from({ length: 5000 }, (_, i) => ({ id: String(i), name: `用户${i}`, team: 'x' }));
  it('虚拟滚动：只渲染可见行，滚动后渲染对应区间', () => {
    render(<DataTable columns={columns} data={big} rowKey={(r) => r.id} virtual={{ height: 400 }} />);
    const initial = bodyRows().length;
    expect(initial).toBeGreaterThan(5);
    expect(initial).toBeLessThan(30);
    expect(screen.getByText('用户0')).toBeInTheDocument();
    expect(screen.queryByText('用户2500')).not.toBeInTheDocument();
    fireEvent.scroll(screen.getByTestId('virtual-scroll'), { target: { scrollTop: 40 * 2500 } });
    expect(screen.getByText('用户2500')).toBeInTheDocument();
    expect(screen.queryByText('用户0')).not.toBeInTheDocument();
    expect(bodyRows().length).toBeLessThan(30);
    expect(screen.getByText(/共 5000 条/)).toBeInTheDocument();
  });
  it('虚拟模式下搜索：滚动区缩短为匹配的行', async () => {
    render(<DataTable columns={columns} data={big} rowKey={(r) => r.id} searchable virtual={{ height: 400 }} />);
    await userEvent.type(screen.getByRole('searchbox', { name: '搜索表格' }), '用户4999');
    expect(bodyRows()).toHaveLength(1);
    expect(screen.getByText(/共 1 条（筛选自 5000 条）/)).toBeInTheDocument();
  });
  it('虚拟模式下全选作用于全部（筛选后的）行', async () => {
    const fn = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={big}
        rowKey={(r) => r.id}
        selectable
        virtual={{ height: 400 }}
        onSelectionChange={fn}
      />,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: '全选' }));
    expect(fn.mock.calls.at(-1)?.[0]).toHaveLength(5000);
  });
});

import { Pagination } from '../components/ui';

describe('Pagination 每页条数', () => {
  it('提供 pageSize 与 onPageSizeChange 时显示选择器，选择后回调', async () => {
    const fn = vi.fn();
    render(<Pagination page={1} pageCount={5} onPageChange={() => {}} pageSize={10} onPageSizeChange={fn} />);
    await userEvent.click(screen.getByRole('combobox', { name: '每页条数' }));
    expect((await screen.findAllByRole('option')).map((o) => o.textContent)).toEqual([
      '10 条/页',
      '20 条/页',
      '50 条/页',
      '100 条/页',
    ]);
    await userEvent.click(screen.getByRole('option', { name: '50 条/页' }));
    expect(fn).toHaveBeenCalledWith(50);
  });
  it('showSizeChanger={false} 关闭选择器', () => {
    render(
      <Pagination
        page={1}
        pageCount={5}
        onPageChange={() => {}}
        pageSize={10}
        onPageSizeChange={() => {}}
        showSizeChanger={false}
      />,
    );
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '下一页' })).toBeInTheDocument();
  });
  it('没有 onPageSizeChange 时不显示选择器（保持原有用法）', () => {
    render(<Pagination page={1} pageCount={5} onPageChange={() => {}} pageSize={10} />);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });
  it('当前 pageSize 不在选项里时自动补进选项；total 显示总数', async () => {
    render(
      <Pagination
        page={1}
        pageCount={5}
        onPageChange={() => {}}
        pageSize={15}
        onPageSizeChange={() => {}}
        pageSizeOptions={[10, 20]}
        total={73}
      />,
    );
    expect(screen.getByText('共 73 条')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: '每页条数' }));
    expect((await screen.findAllByRole('option')).map((o) => o.textContent)).toEqual([
      '10 条/页',
      '15 条/页',
      '20 条/页',
    ]);
  });
});

describe('DataTable 分页', () => {
  type R = { id: string; name: string };
  const data: R[] = Array.from({ length: 47 }, (_, i) => ({ id: String(i + 1), name: `行${i + 1}` }));
  const columns: Column<R>[] = [{ key: 'name', header: '名称' }];
  const bodyRows = () => screen.getAllByRole('row').filter((r) => r.querySelector('td'));

  it('使用带页码的分页组件，点页码跳转', async () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} pageSize={5} />);
    expect(bodyRows()).toHaveLength(5);
    expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument(); // 47 行 / 5 = 10 页，中间折叠为省略号
    await userEvent.click(screen.getByRole('button', { name: '2' }));
    await userEvent.click(screen.getByRole('button', { name: '3' }));
    expect(screen.getByText('行11')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3' })).toHaveAttribute('aria-current', 'page');
  });
  it('切换每页条数：行数变化，并保持当前页第一行仍可见', async () => {
    const fn = vi.fn();
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} pageSize={5} onPageSizeChange={fn} />);
    await userEvent.click(screen.getByRole('button', { name: '2' }));
    await userEvent.click(screen.getByRole('button', { name: '3' })); // 第 11–15 行
    await userEvent.click(screen.getByRole('combobox', { name: '每页条数' }));
    await userEvent.click(await screen.findByRole('option', { name: '10 条/页' }));
    expect(fn).toHaveBeenCalledWith(10);
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByText('行11')).toBeInTheDocument(); // 第 2 页：11–20
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page');
  });
  it('showSizeChanger={false} 时没有选择器，页码仍可用', () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} pageSize={10} showSizeChanger={false} />);
    expect(screen.queryByRole('combobox', { name: '每页条数' })).not.toBeInTheDocument();
    expect(bodyRows()).toHaveLength(10);
  });
  it('筛选后总页数随之缩减，当前页不会越界', async () => {
    render(
      <DataTable
        columns={[{ key: 'name', header: '名称', filter: 'text' }]}
        data={data}
        rowKey={(r) => r.id}
        pageSize={5}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: '筛选名称' }));
    await userEvent.type(await screen.findByLabelText('名称关键词'), '行4');
    expect(screen.getByText(/共 9 条/)).toBeInTheDocument(); // 行4, 行40–47
    expect(screen.queryByRole('button', { name: '3' })).not.toBeInTheDocument();
  });
  it('虚拟滚动模式不显示分页', () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} virtual={{ height: 300 }} />);
    expect(screen.queryByRole('navigation', { name: '分页' })).not.toBeInTheDocument();
  });
});
