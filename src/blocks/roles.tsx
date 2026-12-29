import { useState } from 'react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Checkbox } from '../components/ui/checkbox';
import { Fieldset } from '../components/ui/fieldset';
import { useToast } from '../components/ui/toast';
import { cn } from '../lib/cn';

interface RoleInfo {
  id: string;
  name: string;
  description: string;
  members: number;
}

const roles: RoleInfo[] = [
  { id: 'admin', name: '管理员', description: '拥有全部权限', members: 3 },
  { id: 'editor', name: '编辑', description: '管理内容与发布', members: 8 },
  { id: 'member', name: '成员', description: '查看与创建内容', members: 24 },
  { id: 'guest', name: '访客', description: '只读访问', members: 12 },
];

const modules = [
  {
    id: 'content',
    title: '内容管理',
    description: '文章、页面与媒体资源',
    permissions: [
      { id: 'content.view', label: '查看内容', desc: '浏览列表与详情' },
      { id: 'content.edit', label: '编辑内容', desc: '创建与修改草稿' },
      { id: 'content.publish', label: '发布与下线', desc: '将内容发布到线上' },
      { id: 'content.delete', label: '删除内容', desc: '永久删除与恢复' },
    ],
  },
  {
    id: 'users',
    title: '用户管理',
    description: '团队成员与角色分配',
    permissions: [
      { id: 'users.view', label: '查看成员', desc: '查看成员列表' },
      { id: 'users.invite', label: '邀请成员', desc: '发送邀请邮件' },
      { id: 'users.role', label: '分配角色', desc: '修改成员角色' },
      { id: 'users.disable', label: '停用账号', desc: '禁用成员登录' },
    ],
  },
  {
    id: 'system',
    title: '系统设置',
    description: '全局配置、审计与账单',
    permissions: [
      { id: 'system.settings', label: '修改系统设置', desc: '邮件、支付等配置' },
      { id: 'system.audit', label: '查看审计日志', desc: '访问操作记录' },
      { id: 'system.billing', label: '管理账单', desc: '查看发票与套餐' },
    ],
  },
];

const allPermissions = modules.flatMap((m) => m.permissions.map((p) => p.id));

const defaultPerms: Record<string, string[]> = {
  admin: allPermissions,
  editor: ['content.view', 'content.edit', 'content.publish', 'users.view'],
  member: ['content.view', 'content.edit'],
  guest: ['content.view'],
};

/** 角色权限：左侧选择角色，右侧按模块配置权限，可保存与重置 */
export default function RolesPage() {
  const { toast } = useToast();
  const [activeId, setActiveId] = useState('editor');
  const [perms, setPerms] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(Object.entries(defaultPerms).map(([k, v]) => [k, [...v]])),
  );
  const role = roles.find((r) => r.id === activeId) ?? roles[0];
  const current = perms[activeId] ?? [];

  const toggle = (permissionId: string, on: boolean) => {
    setPerms((prev) => {
      const list = prev[activeId] ?? [];
      return {
        ...prev,
        [activeId]: on ? [...new Set([...list, permissionId])] : list.filter((id) => id !== permissionId),
      };
    });
  };

  const save = () => {
    toast({ title: '权限已保存', description: `${role.name} · ${current.length} 项权限`, type: 'success' });
  };

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">角色权限</h1>
        <p className="mt-1 text-[13px] text-muted">为不同角色配置可访问的模块与操作</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <nav aria-label="角色" className="glass flex h-fit flex-col gap-1 rounded-xl p-2">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveId(r.id)}
              aria-current={r.id === activeId ? 'true' : undefined}
              className={cn(
                'focus-ring flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                r.id === activeId ? 'bg-active text-fg' : 'text-muted hover:bg-hover hover:text-fg',
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">{r.name}</span>
                <span className="block truncate text-[11px] text-muted">{r.description}</span>
              </span>
              <Badge tone={r.id === activeId ? 'blue' : 'neutral'}>{r.members} 人</Badge>
            </button>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">{role.name}</h2>
              <p className="text-xs text-muted">
                已选择 {current.length} / {allPermissions.length} 项权限
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPerms((prev) => ({ ...prev, [activeId]: [...(defaultPerms[activeId] ?? [])] }))}
              >
                重置
              </Button>
              <Button size="sm" onClick={save}>
                保存更改
              </Button>
            </div>
          </div>

          {modules.map((m) => (
            <Fieldset key={m.id} legend={m.title} description={m.description}>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {m.permissions.map((p) => (
                  <Checkbox
                    key={p.id}
                    label={
                      <span>
                        <span className="font-medium">{p.label}</span>
                        <span className="block text-xs text-muted">{p.desc}</span>
                      </span>
                    }
                    checked={current.includes(p.id)}
                    onCheckedChange={(on) => toggle(p.id, on)}
                  />
                ))}
              </div>
            </Fieldset>
          ))}
        </div>
      </div>
    </div>
  );
}
