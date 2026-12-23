import Dashboard from '../blocks/dashboard';
import src from '../blocks/dashboard.tsx?raw';
import { BlockPage } from './BlockPage';

export default function DashboardBlock() {
  return (
    <BlockPage
      title="数据仪表盘"
      name="dashboard"
      source={src}
      description="KPI 卡片（数值 + 涨跌徽标 + 迷你趋势）、面积图、环形图、堆叠柱状图、最近动态和带搜索与状态筛选的订单表格。网格在宽屏 4 列、平板 2 列、手机 1 列。"
      highlights={[
        '卡片标题使用 h2，页面标题层级连续',
        '迷你趋势带“近 7 天趋势”的无障碍名称',
        '订单表格：表格上方搜索 + 表头图标筛选状态',
        '全部使用主题变量，换主色后图表同步变化',
      ]}
    >
      <Dashboard />
    </BlockPage>
  );
}
