import { useState } from 'react';
import { ReasoningBlock } from '../components/ui';
import { DocPage } from './DocPage';

const thought = `用户想比较三种缓存策略。先列出各自的读写复杂度，再结合毛玻璃组件的使用场景给出建议……
1. 先确认数据量级与一致性要求；
2. 对比 LRU、LFU 与 TTL 的淘汰方式；
3. 给出默认推荐。`;

function Demo() {
  const [streaming, setStreaming] = useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted">card（默认）</div>
        <ReasoningBlock defaultOpen duration={4}>
          {thought}
        </ReasoningBlock>
        <ReasoningBlock streaming={streaming}>
          {streaming ? '正在分析问题，逐步整理思路…' : '思考已完成。'}
        </ReasoningBlock>
      </div>
      <div className="space-y-2">
        <div className="text-xs font-medium text-muted">minimal 简约风</div>
        <ReasoningBlock variant="minimal" defaultOpen duration={4}>
          {thought}
        </ReasoningBlock>
        <ReasoningBlock variant="minimal" streaming={streaming}>
          {streaming ? '正在分析问题，逐步整理思路…' : '思考结束会自动收起。'}
        </ReasoningBlock>
      </div>
      <button
        type="button"
        onClick={() => setStreaming((v) => !v)}
        className="focus-ring glass h-8 w-fit rounded-lg px-3 text-[13px] font-medium transition-colors hover:bg-hover"
      >
        {streaming ? '结束思考' : '开始思考'}
      </button>
    </div>
  );
}

export default function ReasoningBlockDoc() {
  return (
    <DocPage
      title="ReasoningBlock"
      description="推理模型思考过程的折叠面板：展示思考用时或“思考中…”的流式状态。两种外观：card 带玻璃背景与边框；minimal 简约风无背景无边框、浅色文字，悬停图标时切换为展开箭头。streaming 开始自动展开，思考结束后自动收起。"
      demo={<Demo />}
      demoCode={`const [streaming, setStreaming] = useState(false);

<ReasoningBlock variant="minimal" defaultOpen duration={4}>
  {thought}
</ReasoningBlock>
<ReasoningBlock variant="minimal" streaming={streaming}>
  {streaming ? "正在分析问题…" : "思考结束会自动收起。"}
</ReasoningBlock>`}
      code={`<ReasoningBlock
  variant="minimal"
  streaming={isThinking}
  duration={seconds}
>
  <Markdown>{reasoning}</Markdown>
</ReasoningBlock>`}
      props={[
        { name: 'children', type: 'ReactNode', desc: '思考内容' },
        { name: 'variant', type: '"card" | "minimal"', def: '"card"', desc: '卡片玻璃样式 / 无背景无边框的简约风' },
        { name: 'label', type: 'ReactNode', def: '"思考过程"', desc: '标题' },
        { name: 'duration', type: 'number', desc: '思考用时（秒），非流式时显示' },
        { name: 'streaming', type: 'boolean', def: 'false', desc: '显示“思考中…”；开始自动展开，结束自动收起' },
        { name: 'defaultOpen / open / onOpenChange', type: '—', desc: '受控或非受控展开状态' },
      ]}
    />
  );
}
