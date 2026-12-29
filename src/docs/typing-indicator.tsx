import { TypingIndicator } from '../components/ui';
import { DocPage } from './DocPage';

export default function TypingIndicatorDoc() {
  return (
    <DocPage
      title="TypingIndicator"
      description="等待模型响应时的三个跳动圆点，带 role=status 与可自定义的提示文字；系统开启“减少动态效果”时停止动画。"
      demo={
        <div className="flex flex-col gap-3">
          <TypingIndicator />
          <TypingIndicator label="正在检索知识库…" />
          <TypingIndicator label="正在调用工具" />
        </div>
      }
      demoCode={`<TypingIndicator />
<TypingIndicator label="正在检索知识库…" />
<TypingIndicator label="正在调用工具" />`}
      code={`{pending ? <TypingIndicator label="正在思考…" /> : <Markdown>{content}</Markdown>}`}
      props={[
        { name: 'label', type: 'string', def: '"AI 正在思考…"', desc: '提示文字；传空字符串只显示圆点' },
        { name: 'className', type: 'string', desc: '额外样式' },
      ]}
    />
  );
}
