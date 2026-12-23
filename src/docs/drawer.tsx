import { Button, Checkbox, Drawer, DrawerClose, Switch } from '../components/ui';
import { DocPage } from './DocPage';

export default function DrawerDoc() {
  return (
    <DocPage
      title="Drawer"
      description="底部抽屉，手机上的主要浮层。按住顶部的横条向下拖动即可关闭：拖过 100px 或快速下滑都会关闭，没拖够会弹回；也可以点遮罩、按 Esc 或点右上角的关闭按钮。桌面上用 Dialog 或 Sheet 更合适。"
      demo={
        <Drawer trigger={<Button>打开筛选</Button>} title="筛选条件" description="向下拖动顶部横条可以关闭。">
          <div className="flex flex-col gap-3">
            <Checkbox label="只看我负责的" defaultChecked />
            <Checkbox label="包含已完成" />
            <Switch label="显示子任务" />
            <div className="mt-2 flex justify-end gap-2">
              <DrawerClose render={<Button variant="ghost" />}>取消</DrawerClose>
              <DrawerClose render={<Button />}>应用</DrawerClose>
            </div>
          </div>
        </Drawer>
      }
      demoCode={`<Drawer trigger={<Button>打开筛选</Button>} title="筛选条件" description="向下拖动顶部横条可以关闭。">
          <div className="flex flex-col gap-3">
            <Checkbox label="只看我负责的" defaultChecked />
            <Checkbox label="包含已完成" />
            <Switch label="显示子任务" />
            <div className="mt-2 flex justify-end gap-2"><DrawerClose render={<Button variant="ghost" />}>取消</DrawerClose><DrawerClose render={<Button />}>应用</DrawerClose></div>
          </div>
        </Drawer>`}
      code={`<Drawer trigger={<Button>打开筛选</Button>} title="筛选条件">
  <Checkbox label="只看我负责的" />
  <DrawerClose render={<Button />}>应用</DrawerClose>
</Drawer>`}
      props={[
        { name: 'trigger', type: 'ReactElement', desc: '触发元素' },
        { name: 'title / description', type: 'ReactNode', desc: '标题与说明' },
        { name: 'open / onOpenChange', type: 'boolean / fn', desc: '受控模式，可选' },
        { name: 'DrawerClose', type: '组件', desc: '放在内容里的关闭按钮，用 render 套自己的 Button' },
      ]}
    />
  );
}
