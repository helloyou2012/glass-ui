import { Copy, FilePlus, Printer, Scissors } from 'lucide-react';
import { Menubar, useToast } from '../components/ui';
import { DocPage } from './DocPage';

function Demo() {
  const { toast } = useToast();
  const say = (t: string) => () => toast({ title: t });
  return (
    <Menubar
      menus={[
        {
          label: '文件',
          items: [
            { label: '新建', icon: <FilePlus />, onSelect: say('新建') },
            { label: '打印', icon: <Printer />, onSelect: say('打印') },
            'separator',
            { label: '退出', danger: true, onSelect: say('退出') },
          ],
        },
        {
          label: '编辑',
          items: [
            { label: '剪切', icon: <Scissors />, onSelect: say('剪切') },
            { label: '复制', icon: <Copy />, onSelect: say('复制') },
            { label: '粘贴', disabled: true },
          ],
        },
        {
          label: '视图',
          items: [
            { label: '放大', onSelect: say('放大') },
            { label: '缩小', onSelect: say('缩小') },
          ],
        },
      ]}
    />
  );
}

export default function MenubarDoc() {
  return (
    <DocPage
      title="Menubar"
      description="应用菜单栏（文件 / 编辑 / 视图）：← → 在菜单间切换，打开一个菜单后，悬停到其他菜单会直接切换过去，和桌面应用一致。条目写法与 Menu 相同。"
      demo={<Demo />}
      demoCode={`function Demo() {
  const { toast } = useToast();
  const say = (t: string) => () => toast({ title: t });
  return (
    <Menubar
      menus={[
        { label: "文件", items: [{ label: "新建", icon: <FilePlus />, onSelect: say("新建") }, { label: "打印", icon: <Printer />, onSelect: say("打印") }, "separator", { label: "退出", danger: true, onSelect: say("退出") }] },
        { label: "编辑", items: [{ label: "剪切", icon: <Scissors />, onSelect: say("剪切") }, { label: "复制", icon: <Copy />, onSelect: say("复制") }, { label: "粘贴", disabled: true }] },
        { label: "视图", items: [{ label: "放大", onSelect: say("放大") }, { label: "缩小", onSelect: say("缩小") }] },
      ]}
    />
  );
}

<Demo />`}
      code={`<Menubar menus={[
  { label: "文件", items: [{ label: "新建", onSelect: create }, "separator", { label: "退出", danger: true }] },
  { label: "编辑", items: [{ label: "复制" }] },
]} />`}
      props={[
        {
          name: 'menus',
          type: '{ label: string; items: MenuEntry[] }[]',
          desc: '菜单列表；条目支持 label / icon / danger / disabled / onSelect / "separator"',
        },
      ]}
    />
  );
}
