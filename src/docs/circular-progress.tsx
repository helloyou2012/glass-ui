import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CircularProgress } from '../components/ui';
import { DocPage } from './DocPage';

export default function CircularProgressDoc() {
  const [v, setV] = useState(20);
  useEffect(() => {
    const t = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 10)), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <DocPage
      title="CircularProgress"
      description="环形进度。传 value 为确定进度，不传则为不确定的旋转状态。role=progressbar，确定态带 aria-valuenow。"
      demo={
        <>
          <CircularProgress value={v} label="上传进度" />
          <CircularProgress value={72} size={72} stroke={6} />
          <CircularProgress value={100} size={40} stroke={4}>
            <Check className="size-4 text-success" />
          </CircularProgress>
          <CircularProgress size={40} stroke={4} label="加载中" />
        </>
      }
      demoCode={`const [v, setV] = useState(20);
  useEffect(() => { const t = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 10)), 900);

<>
          <CircularProgress value={v} label="上传进度" />
          <CircularProgress value={72} size={72} stroke={6} />
          <CircularProgress value={100} size={40} stroke={4}><Check className="size-4 text-success" /></CircularProgress>
          <CircularProgress size={40} stroke={4} label="加载中" />
        </>`}
      code={`<CircularProgress value={72} />
<CircularProgress value={100}><Check /></CircularProgress>
<CircularProgress />  {/* 不确定 */}`}
      props={[
        { name: 'value', type: 'number', desc: '0–100；不传为不确定状态' },
        { name: 'size / stroke', type: 'number', def: '56 / 5', desc: '直径与线宽（px）' },
        { name: 'children', type: 'ReactNode', desc: '环中心内容，默认显示百分比' },
        { name: 'label', type: 'string', def: '"进度"', desc: '无障碍名称' },
      ]}
    />
  );
}
