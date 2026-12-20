import { useState } from 'react';
import { Combobox, MultiCombobox } from '../components/ui';
import { DocPage } from './DocPage';

const people = ['林晓', '陈默', '王岚', '赵宁', '周远', '孙悦', '吴桐', '郑一'].map((n) => ({ value: n, label: n }));

export default function ComboboxDoc() {
  const [one, setOne] = useState<string | null>(null);
  const [many, setMany] = useState<string[]>(['林晓', '陈默']);
  return (
    <DocPage
      title="Combobox"
      description="可输入搜索的下拉。适合选项较多的场景；MultiCombobox 支持多选，已选项显示为可删除的标签。基于 Base UI Combobox。"
      demo={
        <div className="flex w-full max-w-sm flex-col gap-4">
          <div>
            <Combobox options={people} value={one} onValueChange={setOne} placeholder="选择负责人" />
            <p className="mt-1.5 text-xs text-muted">当前值：{one ?? '未选择'}</p>
          </div>
          <div>
            <MultiCombobox options={people} value={many} onValueChange={setMany} placeholder="添加参与人" />
            <p className="mt-1.5 text-xs text-muted">已选：{many.join('、') || '无'}</p>
          </div>
        </div>
      }
      demoCode={`const people = ["林晓", "陈默", "王岚", "赵宁", "周远", "孙悦", "吴桐", "郑一"].map((n) => ({
  value: n,
  label: n,
}));
const [one, setOne] = useState<string | null>(null);
const [many, setMany] = useState<string[]>(["林晓", "陈默"]);

<div className="flex w-full max-w-sm flex-col gap-4">
  <div>
    <Combobox options={people} value={one} onValueChange={setOne} placeholder="选择负责人" />
    <p className="mt-1.5 text-xs text-muted">当前值：{one ?? "未选择"}</p>
  </div>
  <div>
    <MultiCombobox options={people} value={many} onValueChange={setMany} placeholder="添加参与人" />
    <p className="mt-1.5 text-xs text-muted">已选：{many.join("、") || "无"}</p>
  </div>
</div>`}
      code={`<Combobox options={people} value={v} onValueChange={setV} placeholder="选择负责人" />
<MultiCombobox options={people} value={list} onValueChange={setList} />`}
      props={[
        { name: 'options', type: '{ value: string; label: string }[]', desc: '选项' },
        { name: 'value', type: 'string | null  /  string[]', desc: '受控值（多选为数组）' },
        { name: 'onValueChange', type: '(value) => void', desc: '变化回调' },
        { name: 'placeholder / emptyText', type: 'string', desc: '占位与无结果文案' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态' },
      ]}
    />
  );
}
