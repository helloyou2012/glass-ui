import { Bell, Check, Heart, Mail, Plus, Search, Settings, Star, Trash2, User } from 'lucide-react';
import React, { Component, type ComponentType, type ReactNode, useEffect, useMemo, useState } from 'react';
import * as UI from '../components/ui';
import { Alert, Segmented } from '../components/ui';
import { cn } from '../lib/cn';
import { CodeEditor } from './CodeEditor';
import { Highlight } from './Highlight';
import { canEval, compile } from './live';

export const scope: Record<string, unknown> = {
  ...UI,
  cn,
  useState: React.useState,
  useEffect: React.useEffect,
  useMemo: React.useMemo,
  useRef: React.useRef,
  useCallback: React.useCallback,
  Bell,
  Check,
  Heart,
  Mail,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  User,
};

export const presets = [
  {
    id: 'button',
    label: '按钮',
    code: `function Demo() {
  const [loading, setLoading] = useState(false);
  return (
    <Stack direction="row" gap={2} wrap>
      <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1200); }}>
        点我加载
      </Button>
      <Button variant="glass">玻璃</Button>
      <Button variant="ghost">幽灵</Button>
      <Button variant="danger" icon={<Trash2 className="size-3.5" />}>删除</Button>
    </Stack>
  );
}`,
  },
  {
    id: 'form',
    label: '表单',
    code: `function Demo() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [role, setRole] = useState(null);
  const [notify, setNotify] = useState(true);
  const error = name.length > 0 && name.length < 2 ? "至少 2 个字符" : null;
  return (
    <Stack gap={3}>
      <Input placeholder="姓名" value={name} onChange={(e) => setName(e.target.value)} invalid={!!error} />
      {error && <Text size="sm" className="text-danger">{error}</Text>}
      <Select value={role} onValueChange={setRole} placeholder="职能"
        options={[{ value: "fe", label: "前端" }, { value: "be", label: "后端" }]} />
      <Switch label="接收通知" checked={notify} onCheckedChange={setNotify} />
      <Button onClick={() => toast({ title: "已提交", description: name || "（未填写姓名）", type: "success" })}>提交</Button>
    </Stack>
  );
}`,
  },
  {
    id: 'kanban',
    label: '看板',
    code: `function Demo() {
  const [items, setItems] = useState({
    todo: [{ id: "a", title: "设计评审" }, { id: "b", title: "补充测试", meta: "优先级高" }],
    doing: [{ id: "c", title: "重构登录" }],
    done: [],
  });
  return (
    <Kanban
      columns={[{ id: "todo", title: "待办" }, { id: "doing", title: "进行中" }, { id: "done", title: "完成" }]}
      items={items}
      onItemsChange={setItems}
    />
  );
}`,
  },
  {
    id: 'color',
    label: '取色',
    code: `function Demo() {
  const [color, setColor] = useState("#3d6bf5");
  return (
    <Stack direction="row" gap={4} align="center" wrap>
      <ColorPicker value={color} onValueChange={setColor} />
      <div className="h-16 w-40 rounded-xl border border-line" style={{ background: color }} />
    </Stack>
  );
}`,
  },
  {
    id: 'table',
    label: '表格',
    code: `function Demo() {
  const data = [
    { id: 1, name: "林晓", team: "前端", score: 92 },
    { id: 2, name: "陈默", team: "后端", score: 85 },
    { id: 3, name: "王岚", team: "前端", score: 78 },
    { id: 4, name: "赵宁", team: "设计", score: 88 },
  ];
  const columns = [
    { key: "name", header: "姓名", filter: "text", sortValue: (r) => r.name },
    { key: "team", header: "团队", filter: "select" },
    { key: "score", header: "分数", align: "right", sortValue: (r) => r.score },
  ];
  return <DataTable columns={columns} data={data} rowKey={(r) => String(r.id)} />;
}`,
  },
  {
    id: 'jsx',
    label: '只写 JSX',
    code: `<Card>
  <CardTitle>只写 JSX 也可以</CardTitle>
  <CardDescription>不需要定义组件，直接写一段 JSX 即可预览。</CardDescription>
  <Stack direction="row" gap={2} className="mt-3">
    <Badge tone="blue">进行中</Badge>
    <Badge tone="green">已完成</Badge>
  </Stack>
</Card>`,
  },
];

class Boundary extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: Error) {
    return { err: e.message };
  }
  render() {
    return this.state.err ? (
      <Alert tone="danger" title="运行出错">
        {this.state.err}
      </Alert>
    ) : (
      this.props.children
    );
  }
}

export default function PlaygroundDoc() {
  const [pid, setPid] = useState(presets[0].id);
  const [code, setCode] = useState(presets[0].code);
  const [Comp, setComp] = useState<ComponentType | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const evalOk = useMemo(canEval, []);

  useEffect(() => {
    if (!evalOk) return;
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const C = await compile(code, scope);
        if (!alive) return;
        setComp(() => C);
        setErr(null);
        setN((x) => x + 1);
      } catch (e) {
        if (!alive) return;
        setErr((e as Error).message);
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [code, evalOk]);

  const pick = (id: string) => {
    setPid(id);
    const p = presets.find((p) => p.id === id);
    if (p) setCode(p.code);
  };

  return (
    <article>
      <h1 className="text-2xl font-semibold tracking-tight">Playground</h1>
      <p className="mt-2 max-w-3xl text-muted">
        在线改代码，右侧实时预览。所有组件、React hooks 和常用图标都已注入，不需要写 import。可以定义{' '}
        <code className="font-mono text-primary">function Demo()</code>，也可以直接写一段 JSX。
      </p>

      <div className="mt-6 overflow-x-auto pb-1">
        <Segmented value={pid} onValueChange={pick} options={presets.map((p) => ({ value: p.id, label: p.label }))} />
      </div>

      {!evalOk && (
        <Alert tone="warning" title="当前环境禁止在浏览器里编译执行代码" className="mt-4">
          这个页面的内容安全策略不允许 <code className="font-mono">new Function</code>
          ，所以无法实时预览，下面只能查看示例代码。在你自己部署的文档站里不受此限制。
        </Alert>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {evalOk ? (
          <CodeEditor value={code} onChange={setCode} />
        ) : (
          <Highlight code={code} className="glass h-[440px] rounded-xl p-4 font-mono text-xs leading-relaxed" />
        )}
        <div className="glass min-h-[440px] overflow-auto rounded-xl p-5">
          {err && (
            <Alert tone="danger" title="代码有误" className="mb-4">
              <pre className="whitespace-pre-wrap font-mono text-xs">{err}</pre>
            </Alert>
          )}
          {Comp ? (
            <Boundary key={n}>
              <Comp />
            </Boundary>
          ) : (
            <p className="text-[13px] text-muted">{evalOk ? '编译中…' : '预览不可用'}</p>
          )}
        </div>
      </div>
    </article>
  );
}
