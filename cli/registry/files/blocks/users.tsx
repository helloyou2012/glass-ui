import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { type Column, DataTable } from '../components/ui/table';
import { useToast } from '../components/ui/toast';

type Role = '管理员' | '编辑' | '成员' | '访客';
type Status = '已启用' | '已停用' | '待接受';

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  lastActive: string;
}

const initialUsers: UserRow[] = [
  { id: 'u1', name: '林晓', email: 'linxiao@company.com', role: '管理员', status: '已启用', lastActive: '2 分钟前' },
  { id: 'u2', name: '陈默', email: 'chenmo@company.com', role: '编辑', status: '已启用', lastActive: '1 小时前' },
  { id: 'u3', name: '王岚', email: 'wanglan@company.com', role: '成员', status: '已启用', lastActive: '昨天 18:20' },
  { id: 'u4', name: '赵宁', email: 'zhaoning@company.com', role: '成员', status: '已停用', lastActive: '3 天前' },
  { id: 'u5', name: '周远', email: 'zhouyuan@company.com', role: '访客', status: '待接受', lastActive: '尚未登录' },
  { id: 'u6', name: '孙悦', email: 'sunyue@company.com', role: '编辑', status: '已启用', lastActive: '5 小时前' },
  { id: 'u7', name: '李想', email: 'lixiang@company.com', role: '成员', status: '已启用', lastActive: '昨天 09:41' },
  { id: 'u8', name: '何安', email: 'hean@company.com', role: '访客', status: '已启用', lastActive: '上周' },
];

const roleTone = { 管理员: 'blue', 编辑: 'green', 成员: 'neutral', 访客: 'amber' } as const;
const statusTone = { 已启用: 'green', 已停用: 'red', 待接受: 'amber' } as const;

const roleOptions = ['管理员', '编辑', '成员', '访客'].map((r) => ({ value: r, label: r }));

/** 用户管理：成员列表（搜索、角色 / 状态筛选、选择、启停切换）+ 邀请用户弹窗 */
export default function UsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState(initialUsers);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string | null>('成员');
  const [selected, setSelected] = useState<string[]>([]);

  const invite = () => {
    const mail = email.trim();
    if (!mail) return;
    const name = mail.split('@')[0] || '新成员';
    setUsers((all) => [
      {
        id: `u-${Date.now()}`,
        name,
        email: mail,
        role: (role ?? '成员') as Role,
        status: '待接受',
        lastActive: '尚未登录',
      },
      ...all,
    ]);
    toast({ title: '邀请已发送', description: mail, type: 'success' });
    setEmail('');
    setRole('成员');
    setOpen(false);
  };

  const toggle = (row: UserRow, on: boolean) => {
    setUsers((all) => all.map((u) => (u.id === row.id ? { ...u, status: on ? '已启用' : '已停用' } : u)));
    toast({ title: `${row.name} 已${on ? '启用' : '停用'}`, type: on ? 'success' : 'info' });
  };

  const columns: Column<UserRow>[] = [
    {
      key: 'name',
      header: '用户',
      cell: (r) => (
        <span className="flex items-center gap-2.5">
          <Avatar size="sm" name={r.name} />
          <span className="min-w-0">
            <span className="block truncate font-medium">{r.name}</span>
            <span className="block truncate text-xs text-muted">{r.email}</span>
          </span>
        </span>
      ),
      filterValue: (r) => `${r.name} ${r.email}`,
    },
    {
      key: 'role',
      header: '角色',
      filter: 'select',
      cell: (r) => <Badge tone={roleTone[r.role]}>{r.role}</Badge>,
      filterValue: (r) => r.role,
    },
    {
      key: 'status',
      header: '状态',
      filter: 'select',
      cell: (r) => <Badge tone={statusTone[r.status]}>{r.status}</Badge>,
      filterValue: (r) => r.status,
    },
    {
      key: 'lastActive',
      header: '最后活跃',
      cell: (r) => <span className="text-xs text-muted">{r.lastActive}</span>,
    },
    {
      key: 'actions',
      header: '启用',
      align: 'right',
      cell: (r) => (
        <Switch aria-label={`启用 ${r.name}`} checked={r.status === '已启用'} onCheckedChange={(on) => toggle(r, on)} />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">用户管理</h1>
          <p className="mt-1 text-[13px] text-muted">
            共 {users.length} 位成员{selected.length > 0 && `，已选 ${selected.length} 项`}
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          trigger={<Button icon={<UserPlus className="size-3.5" />}>邀请用户</Button>}
          title="邀请用户"
          description="对方会收到一封邀请邮件，接受后即可加入团队。"
          footer={
            <>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                取消
              </Button>
              <Button size="sm" disabled={!email.trim()} onClick={invite}>
                发送邀请
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <label htmlFor="invite-email" className="flex flex-col gap-1.5 text-xs font-medium">
              邮箱
              <Input
                id="invite-email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label htmlFor="invite-role" className="flex flex-col gap-1.5 text-xs font-medium">
              角色
              <Select id="invite-role" value={role} onValueChange={setRole} options={roleOptions} />
            </label>
          </div>
        </Dialog>
      </header>
      <DataTable
        columns={columns}
        data={users}
        rowKey={(r) => r.id}
        selectable
        onSelectionChange={setSelected}
        searchable={{ placeholder: '搜索姓名或邮箱' }}
        pageSize={5}
      />
    </div>
  );
}
