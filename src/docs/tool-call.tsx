import { ToolCall, ToolCallGroup } from '../components/ui';
import { DocPage } from './DocPage';

export default function ToolCallDoc() {
  return (
    <DocPage
      title="ToolCall"
      description="AI 工具调用：显示工具名、运行状态与用时，展开查看调用参数与结果（均为语法高亮代码块）；失败时展示错误信息。两种外观：card 带玻璃背景与边框；minimal 简约风无背景无边框、浅色文字，悬停工具图标时切换为展开箭头，状态以图标紧跟名称显示。两种外观默认都是收起状态。多个相邻工具可用 ToolCallGroup 合并为可折叠的一行。"
      demo={
        <div className="flex w-full max-w-xl flex-col gap-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted">card（默认）</div>
            <ToolCall
              name="web_search"
              status="success"
              duration={820}
              defaultOpen
              args={{ query: 'Glass UI 毛玻璃', limit: 5 }}
              result={{ ok: true, total: 5, citations: 2 }}
            />
            <ToolCall name="read_file" status="running" args={{ path: 'src/components/ui/button.tsx' }} />
            <ToolCall
              name="run_sql"
              status="error"
              duration={1450}
              error="connection refused: 数据库暂时不可用"
              args={{ sql: 'select 1' }}
            />
            <ToolCall name="get_weather" status="pending" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted">minimal 简约风（点击图标或用键盘展开）</div>
            <ToolCall
              variant="minimal"
              name="web_search"
              status="success"
              duration={820}
              args={{ query: 'Glass UI 毛玻璃', limit: 5 }}
              result={{ ok: true, total: 5, citations: 2 }}
            />
            <ToolCall
              variant="minimal"
              name="read_file"
              status="running"
              args={{ path: 'src/components/ui/button.tsx' }}
            />
            <ToolCall
              variant="minimal"
              name="run_sql"
              status="error"
              duration={1450}
              error="connection refused: 数据库暂时不可用"
              args={{ sql: 'select 1' }}
            />
            <ToolCall variant="minimal" name="get_weather" status="pending" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted">ToolCallGroup（多个相邻工具，默认收起）</div>
            <ToolCallGroup
              items={[
                {
                  id: 'g1',
                  name: 'web_search',
                  status: 'success',
                  duration: 820,
                  args: { query: 'Glass UI 毛玻璃', limit: 5 },
                  result: { ok: true, total: 5, citations: 2 },
                },
                {
                  id: 'g2',
                  name: 'read_file',
                  status: 'success',
                  duration: 310,
                  args: { path: 'docs/glass-fallback.md' },
                  result: '已读取 42 行',
                },
              ]}
            />
            <ToolCallGroup
              variant="minimal"
              items={[
                { id: 'm1', name: 'web_search', status: 'running', args: { query: 'Glass UI 毛玻璃' } },
                { id: 'm2', name: 'read_file', status: 'pending', args: { path: 'src/styles.css' } },
              ]}
            />
          </div>
        </div>
      }
      demoCode={`<ToolCall name="web_search" status="success" duration={820}
  args={{ query: "Glass UI 毛玻璃", limit: 5 }}
  result={{ ok: true, total: 5, citations: 2 }} />

<ToolCall variant="minimal" name="web_search" status="success" duration={820}
  args={{ query: "Glass UI 毛玻璃", limit: 5 }}
  result={{ ok: true, total: 5, citations: 2 }} />

<ToolCall variant="minimal" name="read_file" status="running" args={{ path: "src/App.tsx" }} />
<ToolCall variant="minimal" name="run_sql" status="error" duration={1450}
  error="connection refused: 数据库暂时不可用" />

<ToolCallGroup
  variant="minimal"
  items={[
    { id: "g1", name: "web_search", status: "success", args: { query: "毛玻璃" }, result: { ok: true } },
    { id: "g2", name: "read_file", status: "success", args: { path: "src/styles.css" }, result: "已读取 42 行" },
  ]}
/>`}
      code={`<ToolCall
  variant="minimal"
  name={call.name}
  status={call.status}
  args={call.args}
  result={call.result}
  error={call.error}
  duration={call.duration}
/>`}
      props={[
        { name: 'name', type: 'string', desc: '工具名称' },
        { name: 'status', type: '"pending" | "running" | "success" | "error"', def: '"pending"', desc: '调用状态' },
        { name: 'variant', type: '"card" | "minimal"', def: '"card"', desc: '卡片玻璃样式 / 无背景无边框的简约风' },
        { name: 'args', type: 'unknown', desc: '调用参数；字符串原样显示，其余格式化为 JSON' },
        { name: 'result', type: 'unknown', desc: '调用结果，渲染为语法高亮代码块；对象格式化为 JSON' },
        { name: 'error', type: 'ReactNode', desc: '错误信息' },
        { name: 'argsLang / resultLang', type: 'string', desc: '代码块语言，默认自动判断 JSON / 纯文本' },
        { name: 'duration', type: 'number', desc: '用时（毫秒），1 秒以上显示为秒' },
        {
          name: 'defaultOpen / open / onOpenChange',
          type: '—',
          def: 'false',
          desc: '展开状态；无参数与结果时不可折叠',
        },
        {
          name: 'ToolCallGroup.items',
          type: 'ToolCallGroupItem[]',
          desc: '多个相邻工具：id、name、status、args、result、error、duration',
        },
        {
          name: 'ToolCallGroup.variant',
          type: '"card" | "minimal"',
          def: '"card"',
          desc: '分组外观，内部工具以简约风展示',
        },
        { name: 'ToolCallGroup.label', type: 'ReactNode', desc: '覆盖标题，默认“N 个工具调用”' },
      ]}
    />
  );
}
