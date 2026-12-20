import { Button, Dialog, DialogClose, Input } from '../components/ui';
import { DocPage } from './DocPage';

export default function DialogDoc() {
  return (
    <DocPage
      title="Dialog"
      description="基于 Base UI Dialog，焦点锁定、Esc 关闭。进出场使用 motion 弹簧动画，背景模糊遮罩。"
      demo={
        <Dialog
          trigger={<Button>创建工作区</Button>}
          title="创建工作区"
          description="为团队创建一个新的协作空间。"
          footer={
            <>
              <DialogClose render={<Button variant="ghost" />}>取消</DialogClose>
              <DialogClose render={<Button />}>创建</DialogClose>
            </>
          }
        >
          <Input placeholder="工作区名称" />
        </Dialog>
      }
      demoCode={`<Dialog
  trigger={<Button>创建工作区</Button>}
  title="创建工作区"
  description="为团队创建一个新的协作空间。"
  footer={
    <>
      <DialogClose render={<Button variant="ghost" />}>取消</DialogClose>
      <DialogClose render={<Button />}>创建</DialogClose>
    </>
  }
>
  <Input placeholder="工作区名称" />
</Dialog>`}
      code={`<Dialog
  trigger={<Button>创建工作区</Button>}
  title="创建工作区"
  description="为团队创建一个新的协作空间。"
  footer={<DialogClose render={<Button />}>创建</DialogClose>}
>
  <Input placeholder="工作区名称" />
</Dialog>`}
      props={[
        { name: 'trigger', type: 'ReactElement', desc: '触发元素' },
        { name: 'title / description', type: 'ReactNode', desc: '标题与说明' },
        { name: 'footer', type: 'ReactNode', desc: '底部操作区' },
        { name: 'open / onOpenChange', type: 'boolean / fn', desc: '受控模式，可选' },
      ]}
    />
  );
}
