import { BarChart, DonutChart, LineChart } from '../components/ui';
import { DocPage } from './DocPage';

export default function ChartDoc() {
  return (
    <DocPage
      title="Chart"
      description="三个无依赖的 SVG / CSS 图表：BarChart、LineChart、DonutChart。柱子与环形有入场动画，折线图悬停时显示十字线和数值。颜色默认取自主题。"
      demo={
        <div className="grid w-full gap-8 md:grid-cols-2">
          <div>
            <div className="mb-3 text-[13px] font-medium">每周新增问题</div>
            <BarChart
              data={[
                { label: '周一', value: 12 },
                { label: '周二', value: 19 },
                { label: '周三', value: 8 },
                { label: '周四', value: 24 },
                { label: '周五', value: 16 },
                { label: '周六', value: 5 },
                { label: '周日', value: 3 },
              ]}
            />
          </div>
          <div>
            <div className="mb-3 text-[13px] font-medium">温度趋势</div>
            <LineChart
              labels={['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']}
              series={[
                { name: 'CPU', data: [38, 36, 44, 52, 49, 46, 41] },
                { name: 'GPU', data: [34, 33, 40, 49, 51, 43, 37] },
              ]}
            />
          </div>
          <div className="md:col-span-2">
            <div className="mb-3 text-[13px] font-medium">问题状态分布</div>
            <DonutChart
              data={[
                { label: '进行中', value: 42 },
                { label: '待处理', value: 28 },
                { label: '已完成', value: 61 },
                { label: '已阻塞', value: 9 },
              ]}
              center={
                <>
                  <div className="text-xl font-medium tabular-nums">140</div>
                  <div className="text-xs text-muted">总计</div>
                </>
              }
            />
          </div>
        </div>
      }
      demoCode={`<div className="grid w-full gap-8 md:grid-cols-2">
  <div>
    <div className="mb-3 text-[13px] font-medium">每周新增问题</div>
    <BarChart
      data={[
        { label: "周一", value: 12 },
        { label: "周二", value: 19 },
        { label: "周三", value: 8 },
        { label: "周四", value: 24 },
        { label: "周五", value: 16 },
        { label: "周六", value: 5 },
        { label: "周日", value: 3 },
      ]}
    />
  </div>
  <div>
    <div className="mb-3 text-[13px] font-medium">温度趋势</div>
    <LineChart
      labels={["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "24:00"]}
      series={[
        { name: "CPU", data: [38, 36, 44, 52, 49, 46, 41] },
        { name: "GPU", data: [34, 33, 40, 49, 51, 43, 37] },
      ]}
    />
  </div>
  <div className="md:col-span-2">
    <div className="mb-3 text-[13px] font-medium">问题状态分布</div>
    <DonutChart
      data={[
        { label: "进行中", value: 42 },
        { label: "待处理", value: 28 },
        { label: "已完成", value: 61 },
        { label: "已阻塞", value: 9 },
      ]}
      center={
        <>
          <div className="text-xl font-medium tabular-nums">140</div>
          <div className="text-xs text-muted">总计</div>
        </>
      }
    />
  </div>
</div>`}
      code={`<BarChart data={[{ label: "周一", value: 12 }, …]} height={180} />

<LineChart
  labels={["00:00", "04:00", …]}
  series={[{ name: "CPU", data: [38, 36, …] }, { name: "GPU", data: [34, 33, …] }]}
/>

<DonutChart data={[{ label: "进行中", value: 42 }, …]} center={<b>140</b>} />`}
      props={[
        { name: 'BarChart.data', type: '{ label; value }[]', desc: '柱状数据' },
        {
          name: 'LineChart.series / labels',
          type: '{ name; data; color? }[] / string[]',
          desc: '多条折线与横轴标签，data 长度需与 labels 一致',
        },
        { name: 'DonutChart.data', type: '{ label; value; color? }[]', desc: '占比数据，自动换算百分比' },
        { name: 'DonutChart.center', type: 'ReactNode', desc: '环中心内容' },
        { name: 'height / size', type: 'number', desc: '图表高度 / 环直径（px）' },
      ]}
    />
  );
}
