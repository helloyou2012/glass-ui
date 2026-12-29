import { Code2, Lightbulb, PenLine, Search } from 'lucide-react';
import { useState } from 'react';
import { PromptSuggestions } from '../components/ui';
import { DocPage } from './DocPage';

const suggestions = [
  {
    id: 'code',
    label: '解释一段代码',
    prompt: '请逐行解释下面这段代码的作用：',
    description: '粘贴代码，逐步说明',
    icon: <Code2 />,
  },
  {
    id: 'write',
    label: '润色我的文字',
    prompt: '请帮我润色下面的文字，使其更简洁：',
    description: '让表达更清晰流畅',
    icon: <PenLine />,
  },
  {
    id: 'search',
    label: '搜索最新资料',
    prompt: '请帮我查找关于以下主题的最新资料：',
    description: '联网检索并给出引用',
    icon: <Search />,
  },
  {
    id: 'idea',
    label: '头脑风暴',
    prompt: '围绕下面的主题给出 5 个创意点子：',
    description: '快速发散想法',
    icon: <Lightbulb />,
  },
];

function Demo() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="w-full max-w-xl space-y-3">
      <PromptSuggestions
        title="试试这样问"
        suggestions={suggestions}
        onSelect={(s) => setPicked(s.prompt ?? s.label)}
      />
      <div className="glass min-h-9 rounded-lg px-3 py-2 text-[13px] text-muted">
        {picked ?? '点击上方卡片，提示词会填到输入框'}
      </div>
    </div>
  );
}

const demoCode = `const suggestions = [
  { id: "code", label: "解释一段代码", prompt: "请逐行解释下面这段代码的作用：", description: "粘贴代码，逐步说明", icon: <Code2 /> },
  { id: "write", label: "润色我的文字", prompt: "请帮我润色下面的文字，使其更简洁：", description: "让表达更清晰流畅", icon: <PenLine /> },
];

<PromptSuggestions
  title="试试这样问"
  suggestions={suggestions}
  onSelect={(s) => composer.current?.setContent(s.prompt ?? s.label)}
/>`;

export default function PromptSuggestionsDoc() {
  return (
    <DocPage
      title="PromptSuggestions"
      description="空对话时的提示词建议卡片：图标、标题与说明，点击后把完整提示词交给回调（通常填入 ChatComposer）。"
      demo={<Demo />}
      demoCode={demoCode}
      code={`<PromptSuggestions
  suggestions={suggestions}
  onSelect={(s) => send(s.prompt ?? s.label)}
/>`}
      props={[
        { name: 'suggestions', type: 'PromptSuggestion[]', desc: 'id、label，可选 prompt、description、icon' },
        { name: 'onSelect', type: '(suggestion) => void', desc: '点击某项时回调' },
        { name: 'title', type: 'ReactNode', desc: '分组标题' },
        { name: 'className', type: 'string', desc: '额外样式' },
      ]}
    />
  );
}
