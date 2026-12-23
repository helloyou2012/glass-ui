import { CopyButton, useToast } from '../components/ui';
import { DocPage } from './DocPage';

function Demo() {
  const { toast } = useToast();
  return (
    <>
      <div className="glass flex items-center gap-2 rounded-lg py-1 pl-3 pr-1 font-mono text-xs">
        npx glass-ui add button
        <CopyButton value="npx glass-ui add button" />
      </div>
      <CopyButton value="https://glass-ui.dev/start" onCopy={() => toast({ title: '链接已复制', type: 'success' })}>
        复制链接
      </CopyButton>
    </>
  );
}

export default function CopyButtonDoc() {
  return (
    <DocPage
      title="CopyButton"
      description="复制到剪贴板。成功后图标变为对勾 1.5 秒，并通过 aria-live 播报“已复制”；浏览器不允许使用 Clipboard API 时（如非 https 页面）自动退回到 execCommand。"
      demo={<Demo />}
      demoCode={`function Demo() {
  const { toast } = useToast();
  return (
    <>
      <div className="glass flex items-center gap-2 rounded-lg py-1 pl-3 pr-1 font-mono text-xs">npx glass-ui add button<CopyButton value="npx glass-ui add button" /></div>
      <CopyButton value="https://glass-ui.dev/start" onCopy={() => toast({ title: "链接已复制", type: "success" })}>复制链接</CopyButton>
    </>
  );
}

<Demo />`}
      code={`<CopyButton value="npx glass-ui add button" />
<CopyButton value={url} onCopy={() => toast({ title: "已复制" })}>复制链接</CopyButton>`}
      props={[
        { name: 'value', type: 'string', desc: '要复制的文本' },
        { name: 'children', type: 'ReactNode', desc: '按钮文字；不传则只有图标，此时用 label 作无障碍名称' },
        { name: 'label', type: 'string', def: '"复制"', desc: '纯图标按钮的无障碍名称' },
        { name: 'onCopy', type: '() => void', desc: '复制成功后回调' },
      ]}
    />
  );
}
