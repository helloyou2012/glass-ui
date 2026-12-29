import { Code2, Globe, MessageSquarePlus, PenLine, Plus, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/button';
import { ChatComposer, type ChatMessage } from '../components/ui/chat-composer';
import { type CitationItem, CitationList } from '../components/ui/citation-list';
import { ClarifyPrompt, type ClarifyQuestion } from '../components/ui/clarify-prompt';
import { ConfirmPrompt } from '../components/ui/confirm-prompt';
import { ContextMeter, type ContextSegment } from '../components/ui/context-meter';
import { Markdown } from '../components/ui/markdown';
import { MarkdownEditor } from '../components/ui/markdown-editor';
import { type ChatMessageItem, MessageList } from '../components/ui/message-list';
import { type ModelOption, ModelSelector } from '../components/ui/model-selector';
import { type PromptSuggestion, PromptSuggestions } from '../components/ui/prompt-suggestions';
import { ReasoningBlock } from '../components/ui/reasoning-block';
import { TaskPlan, type TaskPlanItem } from '../components/ui/task-plan';
import { useToast } from '../components/ui/toast';
import { ToolCall, ToolCallGroup, type ToolCallGroupItem } from '../components/ui/tool-call';
import { ToolbarButton } from '../components/ui/toolbar';

const LIMIT = 128_000;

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
];

const mentions = [
  { id: 'coder', label: '代码助手', description: '写代码与评审' },
  { id: 'writer', label: '写作助手', description: '润色与翻译' },
  { id: 'search', label: '检索助手', description: '联网查找资料' },
];

const suggestions: PromptSuggestion[] = [
  {
    id: 'glass',
    label: '毛玻璃效果怎么实现？',
    prompt: '毛玻璃效果怎么实现？给出 CSS 示例。',
    description: '原理、CSS 与降级方案',
    icon: <Sparkles />,
  },
  {
    id: 'code',
    label: '审查一段代码',
    prompt: '帮我审查下面这段代码，指出潜在问题并给出改进建议：',
    description: '可访问性、性能与可维护性',
    icon: <Code2 />,
  },
  {
    id: 'write',
    label: '润色周报摘要',
    prompt: '帮我把下面这段周报润色得更简洁：',
    description: '让表达更清晰流畅',
    icon: <PenLine />,
  },
];

const citations: CitationItem[] = [
  {
    id: 'glass-fallback',
    title: '毛玻璃降级与性能',
    url: 'https://glass-ui.dev/glass-fallback',
    source: 'glass-ui.dev',
    logo: 'https://glass-ui.dev/favicon.ico',
    snippet: '系统开启“降低透明度”或不支持 backdrop-filter 时，会去掉模糊并换成不透明底色。',
  },
  {
    id: 'mdn-backdrop',
    title: 'backdrop-filter - CSS',
    url: 'https://developer.mozilla.org/docs/Web/CSS/backdrop-filter',
    source: 'MDN Web Docs',
    logo: 'https://developer.mozilla.org/favicon.ico',
    snippet: 'backdrop-filter 属性用于对元素背后的区域应用图形效果，如模糊或颜色偏移。',
  },
];

const glassAnswer = `### 毛玻璃效果实现要点

1. 半透明底色 + \`backdrop-filter: blur(24px) saturate(160%)\`
2. 用 1px 发丝边框代替投影，建立层次
3. 不支持 \`backdrop-filter\` 或开启“降低透明度”时，降级为不透明底色

> Glass UI 的 \`.glass\` 工具类已经封装了这些细节。`;

interface ReplyExtras {
  reasoning?: string;
  reasoningStreaming?: boolean;
  reasoningDuration?: number;
  plan?: TaskPlanItem[];
  tools?: ToolCallGroupItem[];
  citations?: CitationItem[];
  confirm?: {
    title: string;
    description?: string;
    details?: { label: string; value: string }[];
    tone?: 'default' | 'danger';
    confirmLabel?: string;
    cancelLabel?: string;
  };
  clarify?: {
    title?: string;
    description?: string;
    questions: ClarifyQuestion[];
  };
}

interface Preset {
  title: string;
  messages: ChatMessageItem[];
  extras: Record<string, ReplyExtras>;
  used: number;
}

const presets: Record<string, Preset> = {
  glass: {
    title: '毛玻璃实现方案',
    used: 42_000,
    messages: [
      { id: 'glass-s', role: 'system', content: '今天 14:02' },
      { id: 'glass-u', role: 'user', content: '毛玻璃效果怎么实现？给出 CSS 示例。', createdAt: '14:02' },
      { id: 'glass-a', role: 'assistant', content: glassAnswer, createdAt: '14:02' },
    ],
    extras: {
      'glass-a': {
        reasoning: '用户想了解毛玻璃效果。先在项目文档中检索 .glass 工具类的实现，再整理出核心 CSS 属性与降级方案……',
        reasoningDuration: 3,
        plan: [
          { id: 'glass-p1', title: '理解问题', status: 'completed' },
          { id: 'glass-p2', title: '检索相关文档', status: 'completed', description: 'web_search 返回 2 篇结果' },
          { id: 'glass-p3', title: '整理回答并标注引用', status: 'completed' },
        ],
        tools: [
          {
            id: 'glass-t1',
            name: 'web_search',
            status: 'success',
            args: { query: '毛玻璃 backdrop-filter', limit: 3 },
            result: '{"matches": 2, "citations": 2}',
            duration: 820,
          },
          {
            id: 'glass-t2',
            name: 'read_file',
            status: 'success',
            args: { path: 'docs/glass-fallback.md' },
            result: '已读取 42 行',
            duration: 310,
          },
        ],
        citations,
      },
    },
  },
  translate: {
    title: '产品文案翻译',
    used: 18_000,
    messages: [
      { id: 'tr-s', role: 'system', content: '昨天 18:20' },
      { id: 'tr-u', role: 'user', content: '把“轻盈、通透、克制”翻译成英文，用于产品官网。', createdAt: '18:20' },
      {
        id: 'tr-a',
        role: 'assistant',
        content:
          '可以译成 **Light, translucent, restrained**：\n\n- *Light*：强调轻盈的视觉体量\n- *Translucent*：对应半透明材质\n- *Restrained*：克制、不过度装饰',
        createdAt: '18:20',
      },
    ],
    extras: {},
  },
  deploy: {
    title: '部署确认',
    used: 26_000,
    messages: [
      { id: 'deploy-s', role: 'system', content: '今天 16:30' },
      { id: 'deploy-u', role: 'user', content: '帮我把 v2.4 发布到生产环境。', createdAt: '16:30' },
      { id: 'deploy-a1', role: 'assistant', content: '发布前需要你确认以下操作：', createdAt: '16:30' },
      { id: 'deploy-u2', role: 'user', content: '发布脚本用哪套配置？', createdAt: '16:31' },
      { id: 'deploy-a2', role: 'assistant', content: '请回答下面两个问题，我会据此继续：', createdAt: '16:31' },
    ],
    extras: {
      'deploy-a1': {
        confirm: {
          title: '确认发布 v2.4 到生产环境？',
          description: '将执行构建、上传并切换线上流量，期间可能有短暂中断。',
          tone: 'danger',
          confirmLabel: '确认发布',
          cancelLabel: '取消',
          details: [
            { label: '环境', value: 'production' },
            { label: '版本', value: 'v2.4.0' },
            { label: '命令', value: 'pnpm deploy --prod' },
          ],
        },
      },
      'deploy-a2': {
        clarify: {
          description: '选择发布配置与需要同步的内容。',
          questions: [
            {
              id: 'config',
              question: '使用哪套发布配置？',
              options: [
                { id: 'blue-green', label: '蓝绿发布', description: '零停机切换，可快速回滚', recommended: true },
                { id: 'rolling', label: '滚动发布', description: '逐台替换实例' },
              ],
            },
            {
              id: 'sync',
              question: '需要同步哪些内容？',
              multiple: true,
              allowCustom: true,
              customPlaceholder: '其他内容…',
              options: [
                { id: 'env', label: '环境变量' },
                { id: 'migration', label: '数据库迁移' },
              ],
            },
          ],
        },
      },
    },
  },
};

const sidebarItemCls =
  'focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-hover';

/** ChatBox 对话页：模型选择、上下文用量、提示词编辑、消息列表、推理 / 工具调用 / 引用与输入框 */
export default function ChatBox() {
  const [activeId, setActiveId] = useState('glass');
  const [messages, setMessages] = useState<ChatMessageItem[]>(presets.glass.messages);
  const [extras, setExtras] = useState<Record<string, ReplyExtras>>(presets.glass.extras);
  const [used, setUsed] = useState(presets.glass.used);
  const [model, setModel] = useState<string | null>('claude-sonnet-5-6');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down'>>({});
  const [resolved, setResolved] = useState<Record<string, boolean>>({});
  const [webSearch, setWebSearch] = useState(true);
  const [showPrompt, setShowPrompt] = useState(false);
  const { toast } = useToast();
  const [systemPrompt, setSystemPrompt] = useState('你是 Glass UI 的 AI 助手，回答简洁、准确，优先给出可操作的示例。');
  const reduceMotion = useReducedMotion();
  const timers = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    for (const t of timers.current) {
      window.clearTimeout(t);
      window.clearInterval(t);
    }
    timers.current = [];
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: 卸载时清理模拟回复的定时器
  useEffect(() => () => clearTimers(), []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: 消息与流式内容变化时滚动到底部
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, extras, loading]);

  const stop = () => {
    clearTimers();
    setLoading(false);
    setMessages((all) => all.map((m) => (m.pending || m.streaming ? { ...m, pending: false, streaming: false } : m)));
    setExtras((e) => {
      const next: Record<string, ReplyExtras> = {};
      for (const [k, v] of Object.entries(e)) {
        next[k] = {
          ...v,
          reasoningStreaming: false,
          tools: v.tools?.map((t) => (t.status === 'running' ? { ...t, status: 'error', error: '已停止生成' } : t)),
        };
      }
      return next;
    });
  };

  const loadPreset = (id: string) => {
    clearTimers();
    setLoading(false);
    setResolved({});
    setActiveId(id);
    setShowPrompt(false);
    if (id === 'new') {
      setMessages([]);
      setExtras({});
      return;
    }
    const preset = presets[id];
    setMessages(preset.messages);
    setExtras(preset.extras);
    setUsed(preset.used);
  };

  const runReply = (aid: string, q: string) => {
    const reasoningText = `已收到问题：“${q}”。先在知识库中检索相关文档，对比引用内容，再整理成结构化的回答……`;
    const answer = `### 关于“${q}”

我先检索了相关文档，整理出要点：

1. 先明确目标与约束条件；
2. 拆分步骤，逐步验证结果；
3. 需要时引用可靠来源。

> 这是演示用的模拟回复，接入时把 \`ChatComposer\` 的 \`onSubmit\` 换成你的模型接口即可。`;

    const args = { query: q, limit: 3 };
    const tool1: ToolCallGroupItem = {
      id: `${aid}-t1`,
      name: 'web_search',
      status: 'running',
      args,
    };
    const tool2: ToolCallGroupItem = {
      id: `${aid}-t2`,
      name: 'read_file',
      status: 'pending',
      args: { path: 'src/styles.css' },
    };
    const planBase: TaskPlanItem[] = [
      { id: `${aid}-p1`, title: '理解问题', status: 'in_progress' },
      { id: `${aid}-p2`, title: '检索相关文档', status: 'pending' },
      { id: `${aid}-p3`, title: '整理回答并标注引用', status: 'pending' },
    ];
    const withPlan = (statuses: [TaskPlanItem['status'], TaskPlanItem['status'], TaskPlanItem['status']]) =>
      planBase.map((item, i) => ({ ...item, status: statuses[i] }));

    // 1. 等待首 token → 2. 流式思考 → 3. 依次调用两个工具（合并为可收起分组）→ 4. 流式回答并给出引用
    timers.current.push(
      window.setTimeout(() => {
        setMessages((all) => all.map((m) => (m.id === aid ? { ...m, pending: false } : m)));
        setExtras((e) => ({ ...e, [aid]: { reasoning: '', reasoningStreaming: true, plan: planBase } }));
        let i = 0;
        const thinkTimer = window.setInterval(() => {
          i += 4;
          setExtras((e) => ({
            ...e,
            [aid]: { ...e[aid], reasoning: reasoningText.slice(0, i) },
          }));
          if (i < reasoningText.length) return;
          window.clearInterval(thinkTimer);
          setExtras((e) => ({
            ...e,
            [aid]: {
              ...e[aid],
              reasoningStreaming: false,
              reasoningDuration: 2,
              plan: withPlan(['completed', 'in_progress', 'pending']),
              tools: [tool1, tool2],
            },
          }));
          const toolTimer = window.setTimeout(() => {
            setExtras((e) => ({
              ...e,
              [aid]: {
                ...e[aid],
                tools: [
                  {
                    ...tool1,
                    status: 'success',
                    result: '{"matches": 2, "citations": 2}',
                    duration: 640,
                  },
                  { ...tool2, status: 'running' },
                ],
              },
            }));
            const toolTimer2 = window.setTimeout(() => {
              setExtras((e) => ({
                ...e,
                [aid]: {
                  ...e[aid],
                  plan: withPlan(['completed', 'completed', 'in_progress']),
                  tools: [
                    {
                      ...tool1,
                      status: 'success',
                      result: '{"matches": 2, "citations": 2}',
                      duration: 640,
                    },
                    { ...tool2, status: 'success', result: '{"lines": 42}', duration: 280 },
                  ],
                },
              }));
              setMessages((all) => all.map((m) => (m.id === aid ? { ...m, streaming: true } : m)));
              let j = 0;
              const writeTimer = window.setInterval(() => {
                j += 3;
                setMessages((all) => all.map((m) => (m.id === aid ? { ...m, content: answer.slice(0, j) } : m)));
                if (j < answer.length) return;
                window.clearInterval(writeTimer);
                setMessages((all) =>
                  all.map((m) => (m.id === aid ? { ...m, streaming: false, createdAt: '刚刚' } : m)),
                );
                setExtras((e) => ({
                  ...e,
                  [aid]: { ...e[aid], citations, plan: withPlan(['completed', 'completed', 'completed']) },
                }));
                setLoading(false);
                setUsed((u) => Math.min(LIMIT, u + 2_400));
              }, 30);
              timers.current.push(writeTimer);
            }, 650);
            timers.current.push(toolTimer2);
          }, 900);
          timers.current.push(toolTimer);
        }, 35);
        timers.current.push(thinkTimer);
      }, 650),
    );
  };

  const ask = (display: string, query: string) => {
    const q = query.trim();
    if (!q || loading) return;
    clearTimers();
    const now = Date.now();
    const uid = `u-${now}`;
    const aid = `a-${now}`;
    setMessages((all) => [
      ...all,
      { id: uid, role: 'user', content: display, createdAt: '刚刚' },
      { id: aid, role: 'assistant', content: '', pending: true, createdAt: '刚刚' },
    ]);
    setLoading(true);
    runReply(aid, q);
  };

  const regenerate = (item: ChatMessageItem) => {
    if (loading) return;
    const index = messages.findIndex((m) => m.id === item.id);
    if (index < 0) return;
    const prevUser = [...messages.slice(0, index)].reverse().find((m) => m.role === 'user');
    const q = prevUser ? prevUser.content.replace(/[*_`#>]/g, '').trim() : '重新回答';
    clearTimers();
    setFeedback((f) => {
      const next = { ...f };
      delete next[item.id];
      return next;
    });
    setExtras((e) => ({ ...e, [item.id]: {} }));
    setMessages((all) =>
      all.map((m) => (m.id === item.id ? { ...m, content: '', pending: true, streaming: false, error: undefined } : m)),
    );
    setLoading(true);
    runReply(item.id, q);
  };

  const submit = (msg: ChatMessage) => {
    const display = msg.markdown.trim() || (msg.files.length ? `（已上传 ${msg.files.length} 个附件）` : '');
    const query = msg.text.trim() || (msg.files.length ? `分析附件 ${msg.files[0].name}` : '');
    if (!query) return;
    ask(display, query);
  };

  const segments: ContextSegment[] = [
    { label: '系统提示', value: Math.min(used, 4_000), tone: 'muted' },
    { label: '对话历史', value: Math.max(0, used - 4_000), tone: 'primary' },
  ];

  const history = Object.entries(presets).map(([id, p]) => ({ id, title: p.title }));
  const resolve = (id: string) => setResolved((r) => ({ ...r, [id]: true }));
  // 当前等待用户处理的确认 / 澄清（按消息顺序依次弹出），期间禁用输入框
  const pendingPrompt = messages
    .map((message) => ({ message, extra: extras[message.id] }))
    .find(
      ({ message, extra }) =>
        extra && !resolved[message.id] && (extra.confirm !== undefined || extra.clarify !== undefined),
    );

  const react = (item: ChatMessageItem, value: 'up' | 'down') => {
    setFeedback((f) => ({ ...f, [item.id]: value }));
    toast({ title: value === 'up' ? '感谢反馈' : '已记录改进建议', type: 'success' });
  };

  const share = (item: ChatMessageItem) => {
    navigator.clipboard?.writeText(item.content).catch(() => {});
    toast({ title: '已复制消息内容', description: '可直接粘贴分享给他人', type: 'success' });
  };

  const speak = (item: ChatMessageItem) => {
    try {
      if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(item.content));
      }
    } catch {
      // 环境不支持语音朗读时忽略
    }
    toast({ title: '开始朗读', type: 'info' });
  };

  return (
    <div className="flex h-[660px] w-full overflow-hidden bg-bg/40">
      <aside className="hidden w-52 shrink-0 flex-col gap-1 border-r border-line p-2 md:flex">
        <div className="flex items-center gap-2 px-2 py-2 text-sm font-semibold">
          <span className="flex size-6 items-center justify-center rounded-md bg-solid text-primary-fg">
            <Sparkles className="size-3.5" />
          </span>
          Glass AI
        </div>
        <Button
          variant="glass"
          size="sm"
          className="w-full justify-start"
          icon={<Plus className="size-3.5" />}
          onClick={() => loadPreset('new')}
        >
          新对话
        </Button>
        <div className="mt-3 px-2 text-xs font-medium text-muted">历史对话</div>
        <nav aria-label="历史对话" className="flex flex-col gap-0.5">
          {history.map((h) => (
            <button
              key={h.id}
              type="button"
              aria-current={activeId === h.id ? 'true' : undefined}
              onClick={() => loadPreset(h.id)}
              className={`${sidebarItemCls} ${activeId === h.id ? 'bg-active font-medium text-fg' : 'text-muted'}`}
            >
              <MessageSquarePlus aria-hidden className="size-3.5 shrink-0" />
              <span className="truncate">{h.title}</span>
            </button>
          ))}
          <button
            type="button"
            aria-current={activeId === 'new' ? 'true' : undefined}
            onClick={() => loadPreset('new')}
            className={`${sidebarItemCls} ${activeId === 'new' ? 'bg-active font-medium text-fg' : 'text-muted'}`}
          >
            <Plus aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">未命名对话</span>
          </button>
        </nav>
        <p className="mt-auto px-2 text-[11px] leading-relaxed text-muted">输入 @ 可以提及助手，支持粘贴与拖入附件。</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-bg">
        <header className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
          <ModelSelector
            models={models}
            value={model}
            onValueChange={setModel}
            aria-label="选择模型"
            className="w-52"
          />
          <Button
            variant={showPrompt ? 'primary' : 'ghost'}
            size="sm"
            aria-pressed={showPrompt}
            onClick={() => setShowPrompt((v) => !v)}
          >
            系统提示词
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Plus className="size-3.5" />}
            className="md:hidden"
            onClick={() => loadPreset('new')}
          >
            新对话
          </Button>
          <ContextMeter used={used} limit={LIMIT} segments={segments} legend={false} className="ml-auto w-44 sm:w-52" />
        </header>

        {showPrompt && (
          <section aria-label="系统提示词" className="border-b border-line bg-glass p-3">
            <MarkdownEditor
              aria-label="系统提示词编辑器"
              height={170}
              value={systemPrompt}
              onChange={setSystemPrompt}
              defaultMode="split"
            />
          </section>
        )}

        <div className="relative min-h-0 flex-1">
          <div ref={scrollRef} className="h-full overflow-y-auto p-3 pb-12 sm:p-4 sm:pb-12">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-5 py-6">
                <div className="glass flex size-12 items-center justify-center rounded-2xl text-primary">
                  <Sparkles className="size-6" />
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-semibold tracking-tight">有什么可以帮你？</h2>
                  <p className="mt-1 text-[13px] text-muted">选择下面的示例问题，或直接在下方输入。</p>
                </div>
                <PromptSuggestions
                  title="试试这样问"
                  suggestions={suggestions}
                  onSelect={(s) => ask(s.prompt ?? s.label, s.prompt ?? s.label)}
                  className="max-w-xl"
                />
              </div>
            ) : (
              <MessageList
                items={messages.map((m) => (feedback[m.id] ? { ...m, feedback: feedback[m.id] } : m))}
                onRegenerate={regenerate}
                onFeedback={react}
                onShare={share}
                onSpeak={speak}
                renderContent={(item) => {
                  const extra = extras[item.id];
                  if (!extra) {
                    return <Markdown className={item.streaming ? 'gl-streaming' : undefined}>{item.content}</Markdown>;
                  }
                  return (
                    <div className="space-y-2.5">
                      {extra.plan && <TaskPlan variant="minimal" items={extra.plan} />}
                      {extra.reasoning !== undefined && (
                        <ReasoningBlock
                          variant="minimal"
                          streaming={extra.reasoningStreaming}
                          duration={extra.reasoningDuration}
                          defaultOpen
                        >
                          {extra.reasoning || '正在分析问题…'}
                        </ReasoningBlock>
                      )}
                      {extra.tools &&
                        extra.tools.length > 0 &&
                        (extra.tools.length === 1 ? (
                          <ToolCall
                            variant="minimal"
                            name={extra.tools[0].name}
                            status={extra.tools[0].status}
                            args={extra.tools[0].args}
                            result={extra.tools[0].result}
                            error={extra.tools[0].error}
                            duration={extra.tools[0].duration}
                          />
                        ) : (
                          <ToolCallGroup variant="minimal" items={extra.tools} />
                        ))}
                      {item.content && (
                        <Markdown className={item.streaming ? 'gl-streaming' : undefined}>{item.content}</Markdown>
                      )}
                      {extra.citations && <CitationList items={extra.citations} />}
                    </div>
                  );
                }}
              />
            )}
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/70 to-transparent dark:from-bg dark:via-bg/60"
          />
        </div>

        <footer className="relative px-3 pb-3 pt-0">
          {pendingPrompt && (
            <motion.div
              key={pendingPrompt.message.id}
              initial={reduceMotion ? false : { y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 480, damping: 34 }}
              className="absolute bottom-full left-8 right-8 z-30 max-h-[60vh] overflow-y-auto rounded-t-2xl rounded-b-none border border-b-0 border-line bg-white p-2 dark:bg-surface"
            >
              {pendingPrompt.extra.confirm && (
                <ConfirmPrompt
                  variant="minimal"
                  {...pendingPrompt.extra.confirm}
                  onConfirm={() => {
                    toast({
                      title: '已确认执行',
                      description: pendingPrompt.extra.confirm?.title,
                      type: 'success',
                    });
                    resolve(pendingPrompt.message.id);
                  }}
                  onCancel={() => {
                    toast({ title: '已取消操作', type: 'info' });
                    resolve(pendingPrompt.message.id);
                  }}
                />
              )}
              {pendingPrompt.extra.clarify && (
                <ClarifyPrompt
                  variant="minimal"
                  {...pendingPrompt.extra.clarify}
                  onSubmit={(answers) => {
                    toast({
                      title: '已提交澄清回答',
                      description: `${Object.keys(answers).length} 个问题`,
                      type: 'success',
                    });
                    resolve(pendingPrompt.message.id);
                  }}
                  onSkip={() => {
                    toast({ title: '已跳过澄清', type: 'info' });
                    resolve(pendingPrompt.message.id);
                  }}
                />
              )}
            </motion.div>
          )}
          <ChatComposer
            mentions={mentions}
            loading={loading}
            onStop={stop}
            onSubmit={submit}
            disabled={!!pendingPrompt}
            placeholder={
              pendingPrompt
                ? pendingPrompt.extra.confirm
                  ? '请先确认操作后再输入…'
                  : '请先回答澄清问题后再输入…'
                : '给 AI 发消息…（Enter 发送，Shift+Enter 换行）'
            }
            actions={
              <ToolbarButton
                pressed={webSearch}
                className={`h-7 rounded-full px-2.5 ${webSearch ? 'text-primary' : 'text-muted'}`}
                onClick={() => setWebSearch((v) => !v)}
              >
                <Globe />
                联网搜索
              </ToolbarButton>
            }
          />
        </footer>
      </div>
    </div>
  );
}
