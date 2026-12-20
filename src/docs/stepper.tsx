import { useState } from 'react';
import { Button, Stepper } from '../components/ui';
import { DocPage } from './DocPage';

export default function StepperDoc() {
  const [c, setC] = useState(1);
  const steps = [
    { title: '账号', description: '基本信息' },
    { title: '团队', description: '邀请成员' },
    { title: '套餐', description: '选择方案' },
    { title: '完成' },
  ];
  return (
    <DocPage
      title="Stepper"
      description="分步流程指示，已完成步骤显示对勾，当前步骤高亮，连接线随进度变蓝。"
      demo={
        <div className="w-full">
          <Stepper steps={steps} current={c} />
          <div className="mt-6 flex gap-2">
            <Button size="sm" variant="glass" disabled={c === 0} onClick={() => setC(c - 1)}>
              上一步
            </Button>
            <Button size="sm" disabled={c === steps.length} onClick={() => setC(c + 1)}>
              下一步
            </Button>
          </div>
        </div>
      }
      demoCode={`const [c, setC] = useState(1);
const steps = [
  { title: "账号", description: "基本信息" },
  { title: "团队", description: "邀请成员" },
  { title: "套餐", description: "选择方案" },
  { title: "完成" },
];

<div className="w-full">
  <Stepper steps={steps} current={c} />
  <div className="mt-6 flex gap-2">
    <Button size="sm" variant="glass" disabled={c === 0} onClick={() => setC(c - 1)}>
      上一步
    </Button>
    <Button size="sm" disabled={c === steps.length} onClick={() => setC(c + 1)}>
      下一步
    </Button>
  </div>
</div>`}
      code={`<Stepper steps={[{ title: "账号", description: "基本信息" }, …]} current={1} />`}
      props={[
        { name: 'steps', type: '{ title; description? }[]', desc: '步骤' },
        { name: 'current', type: 'number', desc: '当前步骤下标（从 0 开始），等于步骤数时全部完成' },
      ]}
    />
  );
}
