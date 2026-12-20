import { Alert } from '../components/ui';
import { DocPage } from './DocPage';

export default function AlertDoc() {
  return (
    <DocPage
      title="Alert"
      description="用于页面内的状态提示，四种语义色。"
      demo={
        <div className="flex w-full max-w-md flex-col gap-3">
          <Alert title="有新版本可用">刷新页面即可获取最新功能。</Alert>
          <Alert tone="success" title="已保存">
            更改已同步到所有设备。
          </Alert>
          <Alert tone="warning" title="存储空间即将用完">
            已使用 92%，请清理或升级套餐。
          </Alert>
          <Alert tone="danger" title="支付失败">
            银行卡被拒绝，请更换支付方式后重试。
          </Alert>
        </div>
      }
      demoCode={`<div className="flex w-full max-w-md flex-col gap-3">
  <Alert title="有新版本可用">刷新页面即可获取最新功能。</Alert>
  <Alert tone="success" title="已保存">
    更改已同步到所有设备。
  </Alert>
  <Alert tone="warning" title="存储空间即将用完">
    已使用 92%，请清理或升级套餐。
  </Alert>
  <Alert tone="danger" title="支付失败">
    银行卡被拒绝，请更换支付方式后重试。
  </Alert>
</div>`}
      code={`<Alert tone="danger" title="支付失败">银行卡被拒绝，请更换支付方式后重试。</Alert>`}
      props={[
        { name: 'tone', type: '"info" | "success" | "warning" | "danger"', def: '"info"', desc: '语义色' },
        { name: 'title', type: 'ReactNode', desc: '标题' },
        { name: 'children', type: 'ReactNode', desc: '说明内容' },
      ]}
    />
  );
}
