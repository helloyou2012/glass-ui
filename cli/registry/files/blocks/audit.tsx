import { Download } from 'lucide-react';
import { Avatar } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { type Column, DataTable } from '../components/ui/table';
import { useToast } from '../components/ui/toast';

type AuditAction = '登录' | '权限变更' | '数据导出' | '配置修改' | '删除记录' | '邀请成员';
type AuditResult = '成功' | '失败';

interface LogRow {
  id: string;
  time: string;
  actor: string;
  action: AuditAction;
  target: string;
  ip: string;
  result: AuditResult;
  detail: string;
}

const logs: LogRow[] = [
  {
    id: 'evt_9f21a',
    time: '2026-12-30 09:12:45',
    actor: '林晓',
    action: '权限变更',
    target: '角色「编辑」',
    ip: '10.0.0.12',
    result: '成功',
    detail: '新增权限：发布与下线',
  },
  {
    id: 'evt_8c40b',
    time: '2026-12-30 09:02:10',
    actor: '陈默',
    action: '登录',
    target: '管理控制台',
    ip: '10.0.0.18',
    result: '失败',
    detail: '密码错误（第 2 次尝试）',
  },
  {
    id: 'evt_7a32d',
    time: '2026-12-30 08:47:33',
    actor: '王岚',
    action: '数据导出',
    target: '订单报表',
    ip: '10.0.0.24',
    result: '成功',
    detail: '导出 2,481 行，格式 CSV',
  },
  {
    id: 'evt_6b11e',
    time: '2026-12-30 08:15:08',
    actor: '林晓',
    action: '配置修改',
    target: 'SMTP 设置',
    ip: '10.0.0.12',
    result: '成功',
    detail: 'host: smtp.company.com → smtp-mail.company.com',
  },
  {
    id: 'evt_5d09f',
    time: '2026-12-29 18:32:19',
    actor: '周远',
    action: '删除记录',
    target: '用户 #1042',
    ip: '10.0.0.31',
    result: '成功',
    detail: '永久删除，已保留 30 天备份',
  },
  {
    id: 'evt_4e77a',
    time: '2026-12-29 17:05:44',
    actor: '孙悦',
    action: '邀请成员',
    target: 'an@partner.com',
    ip: '10.0.0.22',
    result: '成功',
    detail: '邀请角色：访客，有效期 7 天',
  },
  {
    id: 'evt_3f62b',
    time: '2026-12-29 15:20:11',
    actor: '赵宁',
    action: '登录',
    target: '管理控制台',
    ip: '10.0.0.27',
    result: '成功',
    detail: 'MFA 验证通过',
  },
  {
    id: 'evt_2a51c',
    time: '2026-12-29 11:08:02',
    actor: '陈默',
    action: '权限变更',
    target: '角色「访客」',
    ip: '10.0.0.18',
    result: '成功',
    detail: '移除权限：数据导出',
  },
  {
    id: 'evt_1b30d',
    time: '2026-12-28 16:44:30',
    actor: '林晓',
    action: '配置修改',
    target: '支付网关',
    ip: '10.0.0.12',
    result: '失败',
    detail: '签名校验失败，已回滚',
  },
  {
    id: 'evt_0c19e',
    time: '2026-12-28 10:12:55',
    actor: '王岚',
    action: '登录',
    target: '管理控制台',
    ip: '10.0.0.24',
    result: '成功',
    detail: '通过企业 SSO 登录',
  },
];

const actionTone: Record<AuditAction, 'neutral' | 'blue' | 'green' | 'amber' | 'red'> = {
  登录: 'neutral',
  权限变更: 'blue',
  数据导出: 'green',
  配置修改: 'amber',
  删除记录: 'red',
  邀请成员: 'blue',
};

/** 审计日志：可搜索、按动作 / 结果筛选、排序，并展开查看详情 */
export default function AuditPage() {
  const { toast } = useToast();
  const columns: Column<LogRow>[] = [
    {
      key: 'time',
      header: '时间',
      sortValue: (r) => r.time,
      cell: (r) => <span className="whitespace-nowrap font-mono text-xs text-muted">{r.time}</span>,
    },
    {
      key: 'actor',
      header: '操作人',
      cell: (r) => (
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <Avatar size="sm" name={r.actor} />
          {r.actor}
        </span>
      ),
      filterValue: (r) => r.actor,
    },
    {
      key: 'action',
      header: '动作',
      filter: 'select',
      cell: (r) => <Badge tone={actionTone[r.action]}>{r.action}</Badge>,
      filterValue: (r) => r.action,
    },
    {
      key: 'target',
      header: '对象',
      cell: (r) => <span className="whitespace-nowrap">{r.target}</span>,
      filterValue: (r) => r.target,
    },
    {
      key: 'ip',
      header: 'IP 地址',
      cell: (r) => <span className="whitespace-nowrap font-mono text-xs text-muted">{r.ip}</span>,
    },
    {
      key: 'result',
      header: '结果',
      filter: 'select',
      cell: (r) => <Badge tone={r.result === '成功' ? 'green' : 'red'}>{r.result}</Badge>,
      filterValue: (r) => r.result,
    },
  ];

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">审计日志</h1>
          <p className="mt-1 text-[13px] text-muted">最近 30 天的管理操作记录，共 {logs.length} 条</p>
        </div>
        <Button
          variant="glass"
          size="sm"
          icon={<Download className="size-3.5" />}
          onClick={() => toast({ title: '日志已导出', description: `${logs.length} 条记录`, type: 'success' })}
        >
          导出日志
        </Button>
      </header>
      <DataTable
        columns={columns}
        data={logs}
        rowKey={(r) => r.id}
        searchable={{ placeholder: '搜索操作人、对象或 IP' }}
        pageSize={6}
        renderExpanded={(r) => (
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
            <span>
              <span className="text-muted">详情：</span>
              {r.detail}
            </span>
            <span>
              <span className="text-muted">请求 ID：</span>
              <span className="font-mono">{r.id}</span>
            </span>
          </div>
        )}
      />
    </div>
  );
}
