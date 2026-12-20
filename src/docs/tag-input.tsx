import { useState } from 'react';
import { TagInput } from '../components/ui';
import { DocPage } from './DocPage';

export default function TagInputDoc() {
  const [t, setT] = useState(['前端', '设计']);
  return (
    <DocPage
      title="TagInput"
      description="自由输入的标签框：Enter 或逗号添加，Backspace 删除最后一个，失焦时自动提交，自动去重。"
      demo={
        <div className="w-full max-w-sm">
          <TagInput value={t} onValueChange={setT} max={6} placeholder="添加标签" />
          <p className="mt-1.5 text-xs text-muted">{t.length} / 6</p>
        </div>
      }
      demoCode={`const [t, setT] = useState(["前端", "设计"]);

<div className="w-full max-w-sm">
  <TagInput value={t} onValueChange={setT} max={6} placeholder="添加标签" />
  <p className="mt-1.5 text-xs text-muted">{t.length} / 6</p>
</div>`}
      code={`<TagInput value={tags} onValueChange={setTags} max={6} />`}
      props={[
        { name: 'value / onValueChange', type: 'string[] / fn', desc: '受控标签列表' },
        { name: 'max', type: 'number', desc: '数量上限' },
        { name: 'placeholder', type: 'string', desc: '为空时的占位文案' },
        { name: 'invalid', type: 'boolean', def: 'false', desc: '错误态' },
      ]}
    />
  );
}
