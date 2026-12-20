import { useState } from 'react';
import { Button, Progress } from '../components/ui';
import { DocPage } from './DocPage';

export default function ProgressDoc() {
  const [v, setV] = useState(40);
  return (
    <DocPage
      title="Progress"
      description="基于 Base UI Progress，进度变化带平滑过渡，支持目标刻度线。"
      demo={
        <div className="flex w-full max-w-sm flex-col gap-4">
          <Progress value={v} label="上传中" marker={70} />
          <div className="flex gap-2">
            <Button size="sm" variant="glass" onClick={() => setV((x) => Math.max(0, x - 15))}>
              −15
            </Button>
            <Button size="sm" variant="glass" onClick={() => setV((x) => Math.min(100, x + 15))}>
              +15
            </Button>
          </div>
        </div>
      }
      demoCode={`const [v, setV] = useState(40);

<div className="flex w-full max-w-sm flex-col gap-4">
  <Progress value={v} label="上传中" marker={70} />
  <div className="flex gap-2">
    <Button size="sm" variant="glass" onClick={() => setV((x) => Math.max(0, x - 15))}>
      −15
    </Button>
    <Button size="sm" variant="glass" onClick={() => setV((x) => Math.min(100, x + 15))}>
      +15
    </Button>
  </div>
</div>`}
      code={`<Progress value={40} label="上传中" />`}
      props={[
        { name: 'value', type: 'number', desc: '0–100' },
        { name: 'label', type: 'ReactNode', desc: '左上角文案' },
        { name: 'marker', type: 'number', desc: '0–100，轨道上的目标刻度线' },
      ]}
    />
  );
}
