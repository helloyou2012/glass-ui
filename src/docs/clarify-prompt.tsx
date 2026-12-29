import { useState } from 'react';
import { ClarifyPrompt, type ClarifyQuestion } from '../components/ui';
import { DocPage } from './DocPage';

const questions: ClarifyQuestion[] = [
  {
    id: 'platform',
    question: '目标平台是哪一个？',
    options: [
      { id: 'web', label: 'Web', description: '桌面与移动端浏览器', recommended: true },
      { id: 'desktop', label: '桌面应用', description: 'Electron / Tauri' },
      { id: 'mobile', label: '移动应用', description: 'React Native / Flutter' },
    ],
  },
  {
    id: 'features',
    question: '需要包含哪些功能？',
    multiple: true,
    allowCustom: true,
    customPlaceholder: '其他功能…',
    options: [
      { id: 'auth', label: '登录与权限' },
      { id: 'chart', label: '数据图表' },
      { id: 'ai', label: 'AI 助手' },
    ],
  },
];

function Demo() {
  const [result, setResult] = useState('等待回答');
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ClarifyPrompt
        description="为了给出更合适的方案，请回答下面两个问题。"
        questions={questions}
        onSubmit={(answers) => setResult(JSON.stringify(answers))}
        onSkip={() => setResult('已跳过澄清')}
      />
      <pre className="glass overflow-x-auto rounded-lg p-3 font-mono text-xs text-muted">{result}</pre>
    </div>
  );
}

export default function ClarifyPromptDoc() {
  return (
    <DocPage
      title="ClarifyPrompt"
      description="AI 澄清问题卡片：支持多个问题、单选 / 多选、推荐标记与自定义输入，提交时一次性返回所有回答；也可跳过。支持 card 与 minimal 两种外观。"
      demo={<Demo />}
      demoCode={`const questions = [
  {
    id: "platform",
    question: "目标平台是哪一个？",
    options: [
      { id: "web", label: "Web", description: "桌面与移动端浏览器", recommended: true },
      { id: "desktop", label: "桌面应用", description: "Electron / Tauri" },
    ],
  },
  {
    id: "features",
    question: "需要包含哪些功能？",
    multiple: true,
    allowCustom: true,
    options: [
      { id: "auth", label: "登录与权限" },
      { id: "chart", label: "数据图表" },
    ],
  },
];

<ClarifyPrompt
  questions={questions}
  onSubmit={(answers) => sendAnswers(answers)}
  onSkip={() => skip()}
/>`}
      code={`<ClarifyPrompt
  variant="minimal"
  title="需要确认需求"
  questions={questions}
  onSubmit={handleAnswers}
/>`}
      props={[
        {
          name: 'questions',
          type: 'ClarifyQuestion[]',
          desc: 'id、question、options，可选 multiple、allowCustom、customPlaceholder',
        },
        {
          name: 'onSubmit',
          type: '(answers) => void | Promise',
          desc: 'answers 为 questionId -> { selected, custom }',
        },
        { name: 'onSkip', type: '() => void | Promise', desc: '传了显示“跳过”按钮' },
        { name: 'title / description', type: 'ReactNode', desc: '标题与说明' },
        { name: 'submitLabel / skipLabel', type: 'string', def: '"提交" / "跳过"', desc: '按钮文字' },
        { name: 'variant', type: '"card" | "minimal"', def: '"card"', desc: '卡片玻璃样式 / 无背景无边框的简约风' },
        { name: 'loading / disabled / onError', type: '—', desc: '受控加载、禁用与异步错误回调' },
      ]}
    />
  );
}
