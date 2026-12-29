import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import {
  type ChatMessageItem,
  CitationList,
  ClarifyPrompt,
  ConfirmPrompt,
  ContextMeter,
  MessageList,
  ModelSelector,
  PromptSuggestions,
  ReasoningBlock,
  TaskPlan,
  ToolCall,
  ToolCallGroup,
  TypingIndicator,
} from '../components/ui';

describe('TypingIndicator', () => {
  it('显示提示文字并有 status 角色', () => {
    render(<TypingIndicator label="正在检索…" />);
    expect(screen.getByRole('status')).toHaveTextContent('正在检索…');
  });
});

describe('MessageList', () => {
  const items: ChatMessageItem[] = [
    { id: 's', role: 'system', content: '今天' },
    { id: 'u', role: 'user', content: '你好', createdAt: '14:02' },
    { id: 'a', role: 'assistant', content: '**回答**', createdAt: '14:02' },
  ];

  it('渲染用户 / 助手 / 系统消息，助手默认用 Markdown', () => {
    render(<MessageList items={items} />);
    expect(screen.getByRole('log', { name: '对话消息' })).toBeInTheDocument();
    expect(screen.getByText('今天')).toBeInTheDocument();
    expect(screen.getByText('你好')).toBeInTheDocument();
    expect(screen.getByText('回答').tagName).toBe('STRONG');
    expect(screen.getAllByText('14:02')).toHaveLength(2);
  });

  it('pending 与空内容的 streaming 显示 TypingIndicator，有内容的 streaming 带光标样式', () => {
    const { container, rerender } = render(
      <MessageList
        items={[
          { id: '1', role: 'assistant', content: '', pending: true },
          { id: '2', role: 'assistant', content: '', streaming: true },
          { id: '3', role: 'assistant', content: '输出中', streaming: true },
        ]}
      />,
    );
    expect(screen.getAllByRole('status')).toHaveLength(2);
    expect(screen.getByText('输出中')).toBeInTheDocument();
    expect(container.querySelector('.gl-streaming')).not.toBeNull();
    rerender(<MessageList items={[{ id: '4', role: 'assistant', content: '出错了', error: '网络错误' }]} />);
    expect(screen.getByRole('alert')).toHaveTextContent('网络错误');
  });

  it('支持分享、朗读与反馈高亮状态', async () => {
    const user = userEvent.setup();
    const onShare = vi.fn();
    const onSpeak = vi.fn();
    const item = { id: 'a', role: 'assistant' as const, content: '**回答**', feedback: 'up' as const };
    render(<MessageList items={[item]} onFeedback={() => {}} onShare={onShare} onSpeak={onSpeak} />);
    const up = screen.getByRole('button', { name: '有帮助' });
    expect(up).toHaveAttribute('aria-pressed', 'true');
    expect(up.className).toContain('text-primary');
    await user.click(screen.getByRole('button', { name: '分享' }));
    expect(onShare).toHaveBeenCalledWith(item);
    await user.click(screen.getByRole('button', { name: '朗读' }));
    expect(onSpeak).toHaveBeenCalledWith(item);
  });

  it('自定义 renderContent 时，流式空内容保留自定义内容而不是 TypingIndicator', () => {
    render(
      <MessageList
        items={[{ id: 'a', role: 'assistant', content: '', streaming: true }]}
        renderContent={() => <span>自定义内容</span>}
      />,
    );
    expect(screen.getByText('自定义内容')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('复制、重新生成与反馈操作', async () => {
    const user = userEvent.setup();
    const onRegenerate = vi.fn();
    const onFeedback = vi.fn();
    render(<MessageList items={[items[2]]} onRegenerate={onRegenerate} onFeedback={onFeedback} />);
    expect(screen.getByRole('button', { name: '复制消息' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '重新生成' }));
    expect(onRegenerate).toHaveBeenCalledWith(items[2]);
    await user.click(screen.getByRole('button', { name: '有帮助' }));
    expect(onFeedback).toHaveBeenCalledWith(items[2], 'up');
    await user.click(screen.getByRole('button', { name: '没帮助' }));
    expect(onFeedback).toHaveBeenLastCalledWith(items[2], 'down');
  });
});

describe('ReasoningBlock', () => {
  it('点击展开内容，非流式显示用时，流式显示思考中', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ReasoningBlock duration={4}>推理过程</ReasoningBlock>);
    expect(screen.queryByText('推理过程')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /思考过程 · 用时 4 秒/ }));
    expect(await screen.findByText('推理过程')).toBeInTheDocument();
    rerender(
      <ReasoningBlock streaming duration={4}>
        推理过程
      </ReasoningBlock>,
    );
    expect(screen.getByRole('button', { name: /思考中…/ })).toBeInTheDocument();
  });
});

describe('ReasoningBlock 简约风', () => {
  it('无背景边框，streaming 自动展开，思考结束后自动收起', async () => {
    const { container, rerender } = render(
      <ReasoningBlock variant="minimal" streaming>
        思考内容
      </ReasoningBlock>,
    );
    expect(container.querySelector('.glass')).toBeNull();
    expect(screen.getByText('思考内容')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /思考中…/ })).toHaveAttribute('aria-expanded', 'true');
    rerender(
      <ReasoningBlock variant="minimal" streaming={false} duration={2}>
        思考内容
      </ReasoningBlock>,
    );
    await waitFor(() => expect(screen.queryByText('思考内容')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: /思考过程 · 用时 2 秒/ })).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('ToolCallGroup', () => {
  it('多个相邻工具合并为一行摘要，默认收起，展开后显示每个工具', async () => {
    const user = userEvent.setup();
    render(
      <ToolCallGroup
        items={[
          { id: 'a', name: 'web_search', status: 'success', args: { q: 1 } },
          { id: 'b', name: 'read_file', status: 'running', args: { path: 'a.ts' } },
        ]}
      />,
    );
    const trigger = screen.getByRole('button', { name: /2 个工具调用/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('1 个运行中')).toBeInTheDocument();
    expect(screen.queryByText('web_search')).not.toBeInTheDocument();
    await user.click(trigger);
    expect(await screen.findByText('web_search')).toBeInTheDocument();
    expect(screen.getByText('read_file')).toBeInTheDocument();
    expect(screen.getByText('1 个运行中')).toBeInTheDocument();
  });
});

describe('ToolCall 代码块高亮', () => {
  it('入参和出参渲染为带语法高亮的代码块', async () => {
    const { container } = render(
      <ToolCall
        name="lookup"
        status="success"
        defaultOpen
        args={{ query: '玻璃', limit: 3 }}
        result={{ ok: true, items: ['a'] }}
      />,
    );
    expect(container.textContent).toContain('"query"');
    expect(container.textContent).toContain('"items"');
    expect(screen.getAllByRole('button', { name: '复制代码' })).toHaveLength(2);
    await waitFor(
      () => {
        const styled = [...container.querySelectorAll('pre span[style]')].map((s) => s.textContent);
        expect(styled).toEqual(expect.arrayContaining(['"玻璃"', '3', 'true']));
      },
      { timeout: 5000 },
    );
  });
});

describe('ToolCall 简约风', () => {
  it('无背景边框，默认收起，点击展开', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ToolCall variant="minimal" name="web_search" status="success" args={{ q: 'x' }} result="ok" />,
    );
    expect(container.querySelector('.glass')).toBeNull();
    expect(container.querySelector('.lucide-wrench')).not.toBeNull();
    expect(container.textContent).not.toContain('"q": "x"');
    const trigger = screen.getByRole('button', { name: /web_search/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger);
    await waitFor(() => expect(container.textContent).toContain('"q": "x"'));
  });
});

describe('ToolCall', () => {
  it('展示状态与用时，展开查看参数和结果', () => {
    render(
      <ToolCall
        name="web_search"
        status="success"
        duration={820}
        defaultOpen
        args={{ query: '毛玻璃' }}
        result="找到 3 条结果"
      />,
    );
    expect(screen.getByText('web_search')).toBeInTheDocument();
    expect(screen.getByText('已完成')).toBeInTheDocument();
    expect(screen.getByText('820ms')).toBeInTheDocument();
    expect(screen.getByText(/"query": "毛玻璃"/)).toBeInTheDocument();
    expect(screen.getByText('找到 3 条结果')).toBeInTheDocument();
  });

  it('默认收起，错误状态展示错误信息；无参数与结果时不可折叠', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ToolCall name="run_sql" status="error" error="连接失败" args="select 1" />);
    expect(screen.queryByText('连接失败')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /run_sql/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('连接失败');
    rerender(<ToolCall name="get_weather" status="running" />);
    expect(screen.getByText('运行中')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('ModelSelector', () => {
  const models = [
    { value: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', provider: 'Anthropic', badge: '快速' },
    { value: 'claude-opus-5-6', label: 'Claude Opus 5.6', provider: 'Anthropic', description: '推理' },
    { value: 'claude-3-haiku', label: 'Claude 3 Haiku', provider: 'Anthropic', disabled: true },
  ];

  it('显示当前模型，打开列表并选择其他模型', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ModelSelector models={models} value="claude-haiku-5-5" onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox', { name: '选择模型' });
    expect(trigger).toHaveTextContent('Claude Haiku 5.5');
    expect(trigger).toHaveTextContent('快速');
    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: /Claude Opus 5.6/ }));
    expect(onValueChange).toHaveBeenCalledWith('claude-opus-5-6');
  });

  it('未选择时显示占位文字', () => {
    render(<ModelSelector models={models} placeholder="选择模型" />);
    expect(screen.getByRole('combobox', { name: '选择模型' })).toHaveTextContent('选择模型');
  });
});

describe('ContextMeter', () => {
  it('显示已用 / 上限、百分比与分段图例', () => {
    render(
      <ContextMeter
        used={42_000}
        limit={128_000}
        segments={[
          { label: '系统提示', value: 4_000, tone: 'muted' },
          { label: '对话历史', value: 38_000 },
        ]}
      />,
    );
    const bar = screen.getByRole('progressbar', { name: '上下文用量' });
    expect(bar).toHaveAttribute('aria-valuenow', '42000');
    expect(bar).toHaveAttribute('aria-valuemax', '128000');
    expect(bar).toHaveAttribute('aria-valuetext', '42k / 128k（33%）');
    expect(screen.getByText('系统提示')).toBeInTheDocument();
    expect(screen.getByText('38k')).toBeInTheDocument();
  });

  it('接近上限时显示警告并钳制百分比', () => {
    render(<ContextMeter used={130_000} limit={128_000} />);
    expect(screen.getByText(/100%/)).toBeInTheDocument();
    expect(screen.getByText(/即将达到上下文上限/)).toBeInTheDocument();
  });
});

describe('PromptSuggestions', () => {
  it('点击建议卡片回调该项', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const item = { id: 'code', label: '解释代码', prompt: '请解释：', description: '逐步说明' };
    render(<PromptSuggestions title="试试这样问" suggestions={[item]} onSelect={onSelect} />);
    expect(screen.getByText('试试这样问')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /解释代码/ }));
    expect(onSelect).toHaveBeenCalledWith(item);
  });
});

describe('CitationList', () => {
  const citations = [
    { id: '1', title: '文档', url: 'https://example.com', source: 'example.com', snippet: '摘要' },
    { id: '2', title: '无链接来源', source: '本地' },
  ];

  it('展示圆形 logo 与数量，悬停弹出详细列表', async () => {
    const user = userEvent.setup();
    render(<CitationList items={citations} />);
    const trigger = screen.getByRole('button', { name: '引用来源：2 个来源' });
    expect(trigger).toHaveTextContent('2 个来源');
    expect(screen.queryByRole('link', { name: /文档/ })).not.toBeInTheDocument();
    await user.hover(trigger);
    const link = await screen.findByRole('link', { name: /文档/ });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(screen.getByText('无链接来源')).toBeInTheDocument();
    expect(screen.getByText('摘要')).toBeInTheDocument();
  });

  it('超出 maxIcons 显示 +N；传 onSelect 时列表项渲染为按钮', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CitationList items={citations} onSelect={onSelect} maxIcons={1} />);
    const trigger = screen.getByRole('button', { name: '引用来源：2 个来源' });
    expect(trigger).toHaveTextContent('+1');
    await user.hover(trigger);
    await user.click(await screen.findByRole('button', { name: /文档/ }));
    expect(onSelect).toHaveBeenCalledWith(citations[0]);
  });
});

describe('TaskPlan', () => {
  const items = [
    { id: '1', title: '理解需求', status: 'completed' as const, description: '确认目标' },
    { id: '2', title: '检索文档', status: 'in_progress' as const },
    { id: '3', title: '整理回答', status: 'pending' as const },
  ];

  it('展示标题、进度与步骤状态，可折叠', async () => {
    const user = userEvent.setup();
    render(<TaskPlan items={items} />);
    const list = screen.getByRole('list', { name: '任务计划' });
    expect(list).toHaveTextContent('理解需求');
    expect(list).toHaveTextContent('确认目标');
    expect(screen.getByText('1/3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /任务计划/ }));
    await waitFor(() => expect(screen.queryByRole('list', { name: '任务计划' })).not.toBeInTheDocument());
  });

  it('简约风无背景边框', async () => {
    const user = userEvent.setup();
    const { container } = render(<TaskPlan variant="minimal" items={items} />);
    expect(container.querySelector('.glass')).toBeNull();
    expect(screen.getByRole('list', { name: '任务计划' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /任务计划/ }));
    await waitFor(() => expect(screen.queryByRole('list', { name: '任务计划' })).not.toBeInTheDocument());
  });
});

describe('ConfirmPrompt', () => {
  it('展示说明与明细，确认和取消分别触发回调', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmPrompt
        title="确认删除旧分支？"
        description="删除后无法恢复"
        details={[{ label: '分支', value: 'feature/old' }]}
        confirmLabel="删除"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    expect(screen.getByText('确认删除旧分支？')).toBeInTheDocument();
    expect(screen.getByText('feature/old')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '取消' }));
    expect(onCancel).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: '删除' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('async 确认处理错误，简约风无背景', async () => {
    const user = userEvent.setup();
    const onError = vi.fn();
    let rejectFn: (e: Error) => void = () => {};
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((_, reject) => {
          rejectFn = reject;
        }),
    );
    const { container } = render(
      <ConfirmPrompt variant="minimal" title="确认操作" onConfirm={onConfirm} onError={onError} confirmLabel="执行" />,
    );
    expect(container.querySelector('.glass')).toBeNull();
    await user.click(screen.getByRole('button', { name: '执行' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    rejectFn(new Error('失败'));
    await waitFor(() => expect(onError).toHaveBeenCalled());
  });
});

describe('ClarifyPrompt', () => {
  const questions = [
    {
      id: 'platform',
      question: '目标平台是哪一个？',
      options: [
        { id: 'web', label: 'Web', recommended: true },
        { id: 'desktop', label: '桌面应用' },
      ],
    },
    {
      id: 'features',
      question: '需要哪些功能？',
      multiple: true,
      allowCustom: true,
      options: [
        { id: 'auth', label: '登录' },
        { id: 'chart', label: '图表' },
      ],
    },
  ];

  it('选择选项、多选与自定义回答后提交，可跳过', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onSkip = vi.fn();
    render(<ClarifyPrompt questions={questions} onSubmit={onSubmit} onSkip={onSkip} />);
    const submit = screen.getByRole('button', { name: '提交' });
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Web/ }));
    await user.click(screen.getByRole('button', { name: /登录/ }));
    await user.click(screen.getByRole('button', { name: /图表/ }));
    await user.type(screen.getByRole('textbox', { name: /自定义回答：需要哪些功能/ }), '导出报告');
    await user.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({
      platform: { selected: ['web'] },
      features: { selected: ['auth', 'chart'], custom: '导出报告' },
    });
    await user.click(screen.getByRole('button', { name: '跳过' }));
    expect(onSkip).toHaveBeenCalledOnce();
  });

  it('简约风无背景边框', () => {
    const { container } = render(<ClarifyPrompt variant="minimal" questions={questions} onSubmit={() => {}} />);
    expect(container.querySelector('.glass')).toBeNull();
  });
});

describe('AI 组件无障碍（axe）', () => {
  it('无违规', async () => {
    const { container } = render(
      <main>
        <MessageList
          items={[
            { id: 'u', role: 'user', content: '你好' },
            { id: 'a', role: 'assistant', content: '**回答**', createdAt: '14:02' },
          ]}
          onRegenerate={() => {}}
          onFeedback={() => {}}
        />
        <TypingIndicator />
        <ReasoningBlock duration={2}>思考</ReasoningBlock>
        <ToolCall name="search" status="success" args={{ q: 'x' }} result="ok" />
        <ModelSelector
          models={[{ value: 'claude-sonnet-5-6', label: 'Claude Sonnet 5.6' }]}
          defaultValue="claude-sonnet-5-6"
        />
        <ContextMeter used={1000} limit={8000} segments={[{ label: '历史', value: 1000 }]} />
        <PromptSuggestions suggestions={[{ id: 'a', label: '建议' }]} onSelect={() => {}} />
        <CitationList items={[{ id: '1', title: '来源', url: 'https://example.com' }]} />
        <ConfirmPrompt
          title="确认操作"
          details={[{ label: '工具', value: 'delete' }]}
          onConfirm={() => {}}
          onCancel={() => {}}
        />
        <ClarifyPrompt
          questions={[{ id: 'q', question: '选择平台', options: [{ id: 'web', label: 'Web' }] }]}
          onSubmit={() => {}}
        />
      </main>,
    );
    await waitFor(async () => expect(await axe(container)).toHaveNoViolations());
  });
});
