import ChatBox from '../blocks/chatbox';
import src from '../blocks/chatbox.tsx?raw';
import { BlockPage } from './BlockPage';

export default function ChatBoxBlock() {
  return (
    <BlockPage
      title="ChatBox 对话页"
      name="chatbox"
      source={src}
      description="完整的 AI 对话页：侧栏历史对话、模型选择、上下文用量、系统提示词编辑器、消息列表、任务计划、简约风的思考过程与工具调用（结束后自动收起 / 默认收起）、引用来源、操作确认（ConfirmPrompt）、澄清问题（ClarifyPrompt）与对话输入框，涵盖全部 AI 组件。"
      highlights={[
        '提交问题后模拟完整流程：等待 → 流式思考（结束后自动收起）→ 工具调用（默认收起）→ 流式回答 → 引用来源',
        '点击“系统提示词”展开 MarkdownEditor',
        '点击“新对话”显示 PromptSuggestions 建议卡片；侧栏“部署确认”预设展示 ConfirmPrompt 与 ClarifyPrompt',
        '生成中可以点击停止，任务计划随流程推进状态，上下文用量随对话增长并变色提醒',
      ]}
    >
      <ChatBox />
    </BlockPage>
  );
}
