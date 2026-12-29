import { useState } from 'react';
import { ConfirmPrompt } from '../components/ui';
import { DocPage } from './DocPage';

function Demo() {
  const [result, setResult] = useState('等待操作');
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <ConfirmPrompt
        title="确认删除旧分支？"
        description="删除后无法恢复，请确认没有未合并的提交。"
        tone="danger"
        confirmLabel="删除分支"
        cancelLabel="取消"
        details={[
          { label: '工具', value: 'delete_branch' },
          { label: '分支', value: 'feature/old-ui' },
          { label: '提交数', value: '12' },
        ]}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 400));
          setResult('已确认：删除分支');
        }}
        onCancel={() => setResult('已取消')}
      />
      <ConfirmPrompt
        variant="minimal"
        title="允许读取项目文件？"
        description="AI 将读取 src/ 下的 3 个文件用于分析。"
        details={[{ label: '范围', value: 'src/**/*.tsx' }]}
        confirmLabel="允许"
        cancelLabel="拒绝"
        onConfirm={() => setResult('已允许读取')}
        onCancel={() => setResult('已拒绝')}
      />
      <p className="text-xs text-muted">{result}</p>
    </div>
  );
}

export default function ConfirmPromptDoc() {
  return (
    <DocPage
      title="ConfirmPrompt"
      description="AI 执行敏感操作前的确认卡片：展示标题、说明与操作明细，支持确认 / 取消与异步加载。tone='danger' 用于删除、发布等高风险操作；支持 card 与 minimal 两种外观。"
      demo={<Demo />}
      demoCode={`<ConfirmPrompt
  title="确认删除旧分支？"
  description="删除后无法恢复，请确认没有未合并的提交。"
  tone="danger"
  confirmLabel="删除分支"
  details={[
    { label: "工具", value: "delete_branch" },
    { label: "分支", value: "feature/old-ui" },
  ]}
  onConfirm={async () => { await deleteBranch("feature/old-ui"); }}
  onCancel={() => setOpen(false)}
/>`}
      code={`<ConfirmPrompt
  variant="minimal"
  title="允许读取项目文件？"
  details={[{ label: "范围", value: "src/**/*.tsx" }]}
  onConfirm={allow}
  onCancel={deny}
/>`}
      props={[
        { name: 'title', type: 'ReactNode', desc: '标题，同时作为分组无障碍名称' },
        { name: 'description', type: 'ReactNode', desc: '补充说明' },
        { name: 'details', type: '{ label, value }[]', desc: '操作明细，如工具名、参数、影响范围' },
        { name: 'tone', type: '"default" | "danger"', def: '"default"', desc: '高风险操作使用危险色调' },
        { name: 'confirmLabel / cancelLabel', type: 'string', def: '"确认" / "取消"', desc: '按钮文字' },
        {
          name: 'onConfirm / onCancel',
          type: '() => void | Promise',
          desc: '确认 / 取消回调；不传 onCancel 时隐藏取消按钮',
        },
        { name: 'loading / disabled / onError', type: '—', desc: '受控加载、禁用与异步错误回调' },
        { name: 'variant', type: '"card" | "minimal"', def: '"card"', desc: '卡片玻璃样式 / 无背景无边框的简约风' },
      ]}
    />
  );
}
