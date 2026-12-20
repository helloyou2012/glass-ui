import { Fan, Power, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BarMeter, Button, Progress, Segmented, Sparkline, Stat, Tooltip } from '../components/ui';
import { DocPage } from './DocPage';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const Divider = () => <div className="my-4 h-px bg-line" />;

function Panel() {
  const [mode, setMode] = useState('strong');
  const [range, setRange] = useState('10m');
  const [temp, setTemp] = useState(() => Array.from({ length: 40 }, (_, i) => 46 + Math.sin(i / 4) * 3 + rnd(0, 2)));
  const [cores, setCores] = useState(() => Array.from({ length: 14 }, () => rnd(0.1, 0.8)));
  const [fan, setFan] = useState({ l: 2830, r: 3061 });

  useEffect(() => {
    const t = setInterval(() => {
      setTemp((d) => [...d.slice(1), Math.max(40, Math.min(58, d[d.length - 1] + rnd(-2, 2)))]);
      setCores(Array.from({ length: 14 }, () => rnd(0.05, 0.95)));
      setFan({ l: Math.round(rnd(2700, 2950)), r: Math.round(rnd(2950, 3200)) });
    }, 1500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="glass w-full max-w-[400px] rounded-2xl p-4">
      <div className="grid grid-cols-2 gap-6">
        {[
          ['左风扇', fan.l, 1350, 5349],
          ['右风扇', fan.r, 1458, 5777],
        ].map(([name, v, min, max]) => (
          <div key={name as string}>
            <div className="mb-1 flex items-center gap-2 text-muted">
              <Fan className="size-4" />
              {name}
            </div>
            <Stat value={v as number} unit="rpm" size="lg" />
            <div className="mt-2">
              <Progress
                value={(((v as number) - (min as number)) / ((max as number) - (min as number))) * 100}
                marker={30}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-muted">
              <span>{min}</span>
              <span>{max}</span>
            </div>
          </div>
        ))}
      </div>

      <Segmented
        className="mt-4 flex w-full [&>*]:flex-1"
        size="sm"
        value={mode}
        onValueChange={setMode}
        options={[
          { value: 'auto', label: '自动' },
          { value: 'quiet', label: '静音' },
          { value: 'balanced', label: '均衡' },
          { value: 'strong', label: '强力' },
          { value: 'manual', label: '手动' },
        ]}
      />
      <Divider />

      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold">温度</span>
          <span className="text-muted">峰值 {Math.round(Math.max(...temp))}°C</span>
        </div>
        <Segmented
          size="sm"
          value={range}
          onValueChange={setRange}
          options={[
            { value: '10m', label: '10m' },
            { value: '30m', label: '30m' },
            { value: '1h', label: '1h' },
          ]}
        />
      </div>
      <div className="mt-2 flex gap-4 text-[13px] text-muted">
        <span>
          CPU <b className="font-medium text-fg">{Math.round(temp[temp.length - 1])}°</b>
        </span>
        <span>
          GPU <b className="font-medium text-fg">{Math.round(temp[temp.length - 1] - 2)}°</b>
        </span>
      </div>
      <Sparkline data={temp} min={20} max={60} height={72} className="mt-2" />
      <Divider />

      <div className="grid grid-cols-2 gap-6">
        <div>
          <div className="mb-2 flex justify-between text-muted">
            <span>CPU</span>
            <span className="text-fg">24% · 3.86 GHz</span>
          </div>
          <BarMeter values={cores} height={40} />
        </div>
        <div>
          <div className="mb-2 flex justify-between text-muted">
            <span>内存</span>
            <span className="text-fg">34.8 / 128 GB</span>
          </div>
          <Progress value={27} />
          <div className="mb-2 mt-4 flex justify-between text-muted">
            <span>GPU</span>
            <span className="text-fg">56%</span>
          </div>
          <Sparkline data={temp.map((t) => t * 1.1)} min={30} max={70} height={24} fill={false} />
        </div>
      </div>
      <Divider />

      <div className="flex items-center justify-between text-muted">
        <span>运行 5 天 21 小时</span>
        <div className="flex gap-1.5">
          <Tooltip content="设置">
            <Button variant="glass" size="sm" aria-label="设置">
              <Settings className="size-3.5" />
            </Button>
          </Tooltip>
          <Tooltip content="电源">
            <Button variant="glass" size="sm" aria-label="电源">
              <Power className="size-3.5" />
            </Button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

export default function DashboardDoc() {
  return (
    <DocPage
      title="仪表盘示例"
      description="用 Stat、Progress、Segmented、Sparkline、BarMeter 组合出的系统监控面板。整体只有毛玻璃、发丝边框与细线分隔，没有投影。数据每 1.5 秒模拟刷新。"
      demo={<Panel />}
      demoCode={`const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const Divider = () => <div className="my-4 h-px bg-line" />;

function Panel() {
  const [mode, setMode] = useState("strong");
  const [range, setRange] = useState("10m");
  const [temp, setTemp] = useState(() =>
    Array.from({ length: 40 }, (_, i) => 46 + Math.sin(i / 4) * 3 + rnd(0, 2))
  );
  const [cores, setCores] = useState(() => Array.from({ length: 14 }, () => rnd(0.1, 0.8)));
  const [fan, setFan] = useState({ l: 2830, r: 3061 });

  useEffect(() => {
    const t = setInterval(() => {
      setTemp((d) => [...d.slice(1), Math.max(40, Math.min(58, d[d.length - 1] + rnd(-2, 2)))]);
      setCores(Array.from({ length: 14 }, () => rnd(0.05, 0.95)));
      setFan({ l: Math.round(rnd(2700, 2950)), r: Math.round(rnd(2950, 3200)) });
    }, 1500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="glass w-full max-w-[400px] rounded-2xl p-4">
      <div className="grid grid-cols-2 gap-6">
        {[
          ["左风扇", fan.l, 1350, 5349],
          ["右风扇", fan.r, 1458, 5777],
        ].map(([name, v, min, max]) => (
          <div key={name as string}>
            <div className="mb-1 flex items-center gap-2 text-muted">
              <Fan className="size-4" />
              {name}
            </div>
            <Stat value={v as number} unit="rpm" size="lg" />
            <div className="mt-2">
              <Progress
                value={(((v as number) - (min as number)) / ((max as number) - (min as number))) * 100}
                marker={30}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-muted">
              <span>{min}</span>
              <span>{max}</span>
            </div>
          </div>
        ))}
      </div>

      <Segmented
        className="mt-4 flex w-full [&>*]:flex-1"
        size="sm"
        value={mode}
        onValueChange={setMode}
        options={[
          { value: "auto", label: "自动" },
          { value: "quiet", label: "静音" },
          { value: "balanced", label: "均衡" },
          { value: "strong", label: "强力" },
          { value: "manual", label: "手动" },
        ]}
      />
      <Divider />

      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold">温度</span>
          <span className="text-muted">峰值 {Math.round(Math.max(...temp))}°C</span>
        </div>
        <Segmented
          size="sm"
          value={range}
          onValueChange={setRange}
          options={[
            { value: "10m", label: "10m" },
            { value: "30m", label: "30m" },
            { value: "1h", label: "1h" },
          ]}
        />
      </div>
      <div className="mt-2 flex gap-4 text-[13px] text-muted">
        <span>
          CPU <b className="font-medium text-fg">{Math.round(temp[temp.length - 1])}°</b>
        </span>
        <span>
          GPU <b className="font-medium text-fg">{Math.round(temp[temp.length - 1] - 2)}°</b>
        </span>
      </div>
      <Sparkline data={temp} min={20} max={60} height={72} className="mt-2" />
      <Divider />

      <div className="grid grid-cols-2 gap-6">
        <div>
          <div className="mb-2 flex justify-between text-muted">
            <span>CPU</span>
            <span className="text-fg">24% · 3.86 GHz</span>
          </div>
          <BarMeter values={cores} height={40} />
        </div>
        <div>
          <div className="mb-2 flex justify-between text-muted">
            <span>内存</span>
            <span className="text-fg">34.8 / 128 GB</span>
          </div>
          <Progress value={27} />
          <div className="mb-2 mt-4 flex justify-between text-muted">
            <span>GPU</span>
            <span className="text-fg">56%</span>
          </div>
          <Sparkline data={temp.map((t) => t * 1.1)} min={30} max={70} height={24} fill={false} />
        </div>
      </div>
      <Divider />

      <div className="flex items-center justify-between text-muted">
        <span>运行 5 天 21 小时</span>
        <div className="flex gap-1.5">
          <Tooltip content="设置">
            <Button variant="glass" size="sm" aria-label="设置">
              <Settings className="size-3.5" />
            </Button>
          </Tooltip>
          <Tooltip content="电源">
            <Button variant="glass" size="sm" aria-label="电源">
              <Power className="size-3.5" />
            </Button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}`}
      code={`<div className="glass rounded-2xl p-4">
  <Stat value={2830} unit="rpm" size="lg" />
  <Progress value={42} marker={30} />
  <Segmented value={mode} onValueChange={setMode} options={…} />
  <Sparkline data={temp} min={20} max={60} height={72} />
  <BarMeter values={cores} height={40} />
</div>`}
    />
  );
}
