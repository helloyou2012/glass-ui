import { useState } from 'react';
import { Autocomplete } from '../components/ui';
import { DocPage } from './DocPage';

const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '苏州'];

export default function AutocompleteDoc() {
  const [v, setV] = useState('');
  return (
    <DocPage
      title="Autocomplete"
      description="自动补全：输入框里可以是任意文字，候选项只是建议。和 Combobox 的区别：Combobox 必须从列表里选一个并记住所选项；Autocomplete 的值就是输入框里的文字（如搜索词、标签、地址）。"
      demo={
        <div className="w-full max-w-xs">
          <Autocomplete items={cities} value={v} onValueChange={setV} placeholder="输入城市，如“海”" />
          <p className="mt-2 text-xs text-muted">当前文字：{v || '（空）'}，可以输入列表之外的内容</p>
        </div>
      }
      demoCode={`const cities = ["北京", "上海", "广州", "深圳", "杭州", "成都", "武汉", "西安", "南京", "苏州"];

const [v, setV] = useState("");

<div className="w-full max-w-xs"><Autocomplete items={cities} value={v} onValueChange={setV} placeholder="输入城市，如“海”" /><p className="mt-2 text-xs text-muted">当前文字：{v || "（空）"}，可以输入列表之外的内容</p></div>`}
      code={`<Autocomplete items={["北京", "上海", …]} value={text} onValueChange={setText} />`}
      props={[
        { name: 'items', type: 'string[]', desc: '候选项，按输入内容包含匹配过滤' },
        { name: 'value / onValueChange', type: 'string / (value: string) => void', desc: '输入框里的文字' },
        {
          name: 'emptyText / placeholder / invalid',
          type: 'string / string / boolean',
          desc: '无匹配文案、占位、错误态',
        },
      ]}
    />
  );
}
