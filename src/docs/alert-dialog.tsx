import { AlertDialog, Button, useToast } from '../components/ui';
import { DocPage } from './DocPage';

function Demo() {
  const { toast } = useToast();
  return (
    <>
      <AlertDialog
        trigger={<Button variant="danger">删除项目</Button>}
        title="删除“官网改版”？"
        description="项目里的所有问题和评论都会被永久删除，无法撤销。"
        confirmText="永久删除"
        danger
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 800));
          toast({ title: '项目已删除', type: 'success' });
        }}
      />
      <AlertDialog
        trigger={<Button variant="glass">发布更新</Button>}
        title="现在发布？"
        description="发布后所有用户会立刻看到新版本。"
        confirmText="发布"
        onConfirm={() => toast({ title: '已发布', type: 'success' })}
      />
    </>
  );
}

export default function AlertDialogDoc() {
  return (
    <DocPage
      title="AlertDialog"
      description="确认类对话框，用于破坏性或不可逆的操作。和 Dialog 的区别：必须明确点“确认”或“取消”，点击遮罩不会关闭；屏幕阅读器会把它当作 alertdialog 立即朗读。onConfirm 返回 Promise 时，确认按钮显示加载，成功后才关闭，失败则保持打开。"
      demo={<Demo />}
      demoCode={`function Demo() {
  const { toast } = useToast();
  return (
    <>
      <AlertDialog
        trigger={<Button variant="danger">删除项目</Button>}
        title="删除“官网改版”？"
        description="项目里的所有问题和评论都会被永久删除，无法撤销。"
        confirmText="永久删除"
        danger
        onConfirm={async () => { await new Promise((r) => setTimeout(r, 800)); toast({ title: "项目已删除", type: "success" }); }}
      />
      <AlertDialog trigger={<Button variant="glass">发布更新</Button>} title="现在发布？" description="发布后所有用户会立刻看到新版本。" confirmText="发布" onConfirm={() => toast({ title: "已发布", type: "success" })} />
    </>
  );
}

<Demo />`}
      code={`<AlertDialog
  trigger={<Button variant="danger">删除项目</Button>}
  title="删除“官网改版”？"
  description="此操作无法撤销。"
  confirmText="永久删除"
  danger
  onConfirm={async () => { await api.deleteProject(id); }}
/>`}
      props={[
        { name: 'trigger', type: 'ReactElement', desc: '触发元素' },
        { name: 'title / description', type: 'ReactNode', desc: '标题与说明' },
        { name: 'confirmText / cancelText', type: 'string', def: '"确认" / "取消"', desc: '按钮文案' },
        { name: 'danger', type: 'boolean', def: 'false', desc: '确认按钮为红色' },
        { name: 'onConfirm', type: '() => unknown', desc: '返回 Promise 时等待完成；抛出异常则保持打开' },
        { name: 'open / onOpenChange', type: 'boolean / fn', desc: '受控模式，可选' },
      ]}
    />
  );
}
