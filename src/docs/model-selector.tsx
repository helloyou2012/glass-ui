import { useState } from 'react';
import { type ModelOption, ModelSelector } from '../components/ui';
import { DocPage } from './DocPage';

const models: ModelOption[] = [
  {
    value: 'claude-haiku-5-5',
    label: 'Claude Haiku 5.5',
    provider: 'Anthropic',
    description: '低延迟，适合简单对话',
    badge: '快速',
  },
  {
    value: 'claude-sonnet-5-6',
    label: 'Claude Sonnet 5.6',
    provider: 'Anthropic',
    description: '速度与质量均衡',
    badge: '默认',
  },
  {
    value: 'claude-opus-5-6',
    label: 'Claude Opus 5.6',
    provider: 'Anthropic',
    description: '适合复杂任务与长上下文',
    badge: '推理',
  },
  { value: 'gpt-5', label: 'GPT-5', provider: 'OpenAI', description: '通用对话与工具调用' },
  {
    value: 'gemini-2-5-pro',
    label: 'Gemini 2.5 Pro',
    provider: 'Google',
    description: '多模态与长上下文',
    badge: '多模态',
  },
  {
    value: 'claude-3-haiku',
    label: 'Claude 3 Haiku',
    provider: 'Anthropic',
    description: '已停止更新',
    disabled: true,
  },
];

function Demo() {
  const [value, setValue] = useState<string | null>('claude-sonnet-5-6');
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ModelSelector models={models} value={value} onValueChange={setValue} className="w-60" />
      <span className="text-xs text-muted">当前：{value ?? '未选择'}</span>
      <ModelSelector models={models} placeholder="对比模型" defaultValue="claude-haiku-5-5" />
    </div>
  );
}

export default function ModelSelectorDoc() {
  return (
    <DocPage
      title="ModelSelector"
      description="选择 AI 模型的下拉菜单：触发器显示模型名、提供方与标签，列表项带说明文字，支持禁用与空列表提示。基于 Base UI Select，键盘可操作。"
      demo={<Demo />}
      demoCode={`const models = [
  { value: "claude-haiku-5-5", label: "Claude Haiku 5.5", provider: "Anthropic", description: "低延迟", badge: "快速" },
  { value: "claude-sonnet-5-6", label: "Claude Sonnet 5.6", provider: "Anthropic", description: "速度与质量均衡", badge: "默认" },
  { value: "claude-opus-5-6", label: "Claude Opus 5.6", provider: "Anthropic", description: "复杂任务与长上下文", badge: "推理" },
  { value: "gpt-5", label: "GPT-5", provider: "OpenAI", description: "通用对话与工具调用" },
];

const [value, setValue] = useState("claude-sonnet-5-6");

<ModelSelector models={models} value={value} onValueChange={setValue} />`}
      code={`<ModelSelector
  models={models}
  value={model}
  onValueChange={setModel}
  aria-label="选择模型"
/>`}
      props={[
        { name: 'models', type: 'ModelOption[]', desc: 'value / label，可选 provider、description、badge、disabled' },
        { name: 'value / defaultValue', type: 'string | null', desc: '受控 / 非受控' },
        { name: 'onValueChange', type: '(value: string | null) => void', desc: '选择变化时回调' },
        { name: 'placeholder', type: 'string', def: '"选择模型"', desc: '未选择时的提示' },
        { name: 'disabled / aria-label / className', type: '—', desc: '禁用、无障碍名称与触发器样式' },
      ]}
    />
  );
}
