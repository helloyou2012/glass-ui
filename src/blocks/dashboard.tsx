import { Download } from 'lucide-react';
import { Avatar } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardTitle } from '../components/ui/card';
import { BarChart, DonutChart, LineChart } from '../components/ui/chart';
import { Sparkline } from '../components/ui/sparkline';
import { Stat } from '../components/ui/stat';
import { type Column, DataTable } from '../components/ui/table';
import { Timeline } from '../components/ui/timeline';

const kpis = [
  { label: '营收', value: '¥128.4k', delta: '+12.5%', up: true, data: [12, 15, 14, 18, 17, 22, 26] },
  { label: '订单', value: '1,842', delta: '+4.2%', up: true, data: [30, 28, 34, 33, 38, 36, 41] },
  { label: '转化率', value: '3.8%', delta: '-0.6%', up: false, data: [4.4, 4.2, 4.3, 4.1, 3.9, 4, 3.8] },
  { label: '活跃用户', value: '23.1k', delta: '+8.9%', up: true, data: [18, 19, 21, 20, 22, 23, 23.1] },
];

interface Order {
  id: string;
  customer: string;
  status: '已支付' | '待支付' | '已退款';
  amount: number;
}
const orders: Order[] = [
  { id: '#1042', customer: '林晓', status: '已支付', amount: 1280 },
  { id: '#1041', customer: '陈默', status: '待支付', amount: 460 },
  { id: '#1040', customer: '王岚', status: '已支付', amount: 2290 },
  { id: '#1039', customer: '赵宁', status: '已退款', amount: 320 },
  { id: '#1038', customer: '周远', status: '已支付', amount: 880 },
  { id: '#1037', customer: '孙悦', status: '待支付', amount: 150 },
];
const tone = { 已支付: 'green', 待支付: 'blue', 已退款: 'red' } as const;
const columns: Column<Order>[] = [
  { key: 'id', header: '订单', cell: (r) => <span className="font-mono text-xs text-muted">{r.id}</span> },
  {
    key: 'customer',
    header: '客户',
    cell: (r) => (
      <span className="inline-flex items-center gap-2">
        <Avatar size="sm" name={r.customer} />
        {r.customer}
      </span>
    ),
    filterValue: (r) => r.customer,
  },
  {
    key: 'status',
    header: '状态',
    filter: 'select',
    cell: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge>,
    filterValue: (r) => r.status,
  },
  {
    key: 'amount',
    header: '金额',
    align: 'right',
    sortValue: (r) => r.amount,
    cell: (r) => `¥${r.amount.toLocaleString()}`,
  },
];

/** 数据仪表盘：KPI 卡片 + 面积图 + 堆叠柱状图 + 环形图 + 动态 + 订单表格（带搜索与筛选） */
export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">概览</h1>
          <p className="mt-1 text-[13px] text-muted">过去 7 天的业务表现</p>
        </div>
        <Button variant="glass" size="sm" icon={<Download className="size-3.5" />}>
          导出
        </Button>
      </header>

      <section aria-label="关键指标" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <Stat label={k.label} value={k.value} />
              <Badge tone={k.up ? 'green' : 'red'}>{k.delta}</Badge>
            </div>
            <Sparkline
              data={k.data}
              height={36}
              label={`${k.label}近 7 天趋势`}
              className={k.up ? 'text-success' : 'text-danger'}
            />
          </Card>
        ))}
      </section>

      <section className="grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle as="h2" className="mb-3">
            访问量与转化
          </CardTitle>
          <LineChart
            area
            labels={['周一', '周二', '周三', '周四', '周五', '周六', '周日']}
            series={[
              { name: '访问量', data: [1200, 1450, 1380, 1820, 1710, 2100, 2350] },
              { name: '转化', data: [420, 510, 470, 640, 600, 780, 890] },
            ]}
          />
        </Card>
        <Card>
          <CardTitle as="h2" className="mb-3">
            流量来源
          </CardTitle>
          <DonutChart
            data={[
              { label: '搜索', value: 46 },
              { label: '直接', value: 28 },
              { label: '社交', value: 18 },
              { label: '其他', value: 8 },
            ]}
            size={120}
            center={
              <>
                <div className="text-lg font-medium">23.1k</div>
                <div className="text-xs text-muted">访客</div>
              </>
            }
          />
        </Card>
      </section>

      <section className="grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle as="h2" className="mb-3">
            各渠道订单
          </CardTitle>
          <BarChart
            stacked
            labels={['周一', '周二', '周三', '周四', '周五']}
            series={[
              { name: '线上', data: [32, 41, 38, 52, 47] },
              { name: '门店', data: [18, 22, 19, 27, 25] },
            ]}
          />
        </Card>
        <Card>
          <CardTitle as="h2" className="mb-3">
            最近动态
          </CardTitle>
          <Timeline
            items={[
              { title: '新订单 #1042', time: '刚刚', tone: 'success' },
              { title: '退款申请 #1039', time: '20 分钟前', tone: 'danger' },
              { title: '库存预警：蓝色款', time: '1 小时前', tone: 'primary' },
            ]}
          />
        </Card>
      </section>

      <Card className="p-4">
        <CardTitle as="h2" className="mb-3">
          最近订单
        </CardTitle>
        <DataTable
          columns={columns}
          data={orders}
          rowKey={(r) => r.id}
          searchable={{ placeholder: '搜索订单、客户…' }}
          pageSize={5}
          showSizeChanger={false}
        />
      </Card>
    </div>
  );
}
