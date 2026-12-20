import { Button, useToast } from '../components/ui';
import { DocPage } from './DocPage';

function Demo() {
  const { toast } = useToast();
  return (
    <>
      <Button
        variant="glass"
        onClick={() => toast({ title: '已保存', description: '更改已同步到所有设备。', type: 'success' })}
      >
        成功
      </Button>
      <Button variant="glass" onClick={() => toast({ title: '有新版本可用', type: 'info' })}>
        信息
      </Button>
      <Button
        variant="glass"
        onClick={() => toast({ title: '存储空间即将用完', description: '已使用 92%。', type: 'warning' })}
      >
        警告
      </Button>
      <Button
        variant="glass"
        onClick={() =>
          toast({ title: '支付失败', description: '银行卡被拒绝，请更换支付方式。', type: 'error', timeout: 8000 })
        }
      >
        错误
      </Button>
    </>
  );
}

export default function ToastDoc() {
  return (
    <DocPage
      title="Toast"
      description="基于 Base UI Toast 的操作反馈通知，出现在右下角，到时间自动消失，悬停时暂停计时。应用根部需包裹 ToastProvider。"
      demo={<Demo />}
      demoCode={`function Demo() {
  const { toast } = useToast();
  return (
    <>
      <Button
        variant="glass"
        onClick={() => toast({ title: "已保存", description: "更改已同步到所有设备。", type: "success" })}
      >
        成功
      </Button>
      <Button variant="glass" onClick={() => toast({ title: "有新版本可用", type: "info" })}>
        信息
      </Button>
      <Button
        variant="glass"
        onClick={() => toast({ title: "存储空间即将用完", description: "已使用 92%。", type: "warning" })}
      >
        警告
      </Button>
      <Button
        variant="glass"
        onClick={() =>
          toast({ title: "支付失败", description: "银行卡被拒绝，请更换支付方式。", type: "error", timeout: 8000 })
        }
      >
        错误
      </Button>
    </>
  );
}

<Demo />`}
      code={`// main.tsx
<ToastProvider><App /></ToastProvider>

// 任意组件内
const { toast } = useToast();
toast({ title: "已保存", description: "更改已同步。", type: "success" });`}
      props={[
        { name: 'title', type: 'ReactNode', desc: '标题' },
        { name: 'description', type: 'ReactNode', desc: '说明' },
        { name: 'type', type: '"success" | "error" | "warning" | "info"', def: '"info"', desc: '决定图标' },
        { name: 'timeout', type: 'number', def: '4000', desc: '自动关闭毫秒数' },
        { name: 'ToastProvider timeout', type: 'number', def: '4000', desc: '全局默认时长' },
      ]}
    />
  );
}
