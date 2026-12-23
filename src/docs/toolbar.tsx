import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from 'lucide-react';
import { useState } from 'react';
import { Toolbar, ToolbarButton, ToolbarSeparator } from '../components/ui';
import { DocPage } from './DocPage';

export default function ToolbarDoc() {
  const [on, setOn] = useState({ b: true, i: false, u: false });
  const [align, setAlign] = useState('left');
  const t = (k: 'b' | 'i' | 'u') => () => setOn((s) => ({ ...s, [k]: !s[k] }));
  return (
    <DocPage
      title="Toolbar"
      description="工具栏。和一排普通按钮的区别是键盘体验：Tab 只会停在工具栏里的一个按钮上，进入后用 ← → 在按钮之间移动（roving focus），这样一个工具栏只占一个 Tab 停靠点。"
      demo={
        <Toolbar aria-label="文字格式">
          <ToolbarButton aria-label="粗体" pressed={on.b} onClick={t('b')}>
            <Bold />
          </ToolbarButton>
          <ToolbarButton aria-label="斜体" pressed={on.i} onClick={t('i')}>
            <Italic />
          </ToolbarButton>
          <ToolbarButton aria-label="下划线" pressed={on.u} onClick={t('u')}>
            <Underline />
          </ToolbarButton>
          <ToolbarSeparator />
          {(
            [
              ['left', '左对齐', AlignLeft],
              ['center', '居中', AlignCenter],
              ['right', '右对齐', AlignRight],
            ] as const
          ).map(([k, l, I]) => (
            <ToolbarButton key={k} aria-label={l} pressed={align === k} onClick={() => setAlign(k)}>
              <I />
            </ToolbarButton>
          ))}
        </Toolbar>
      }
      demoCode={`const [on, setOn] = useState({ b: true, i: false, u: false });
  const [align, setAlign] = useState("left");
  const t = (k: "b" | "i" | "u") => () => setOn((s) => ({ ...s, [k]: !s[k] }));

<Toolbar aria-label="文字格式">
          <ToolbarButton aria-label="粗体" pressed={on.b} onClick={t("b")}><Bold /></ToolbarButton>
          <ToolbarButton aria-label="斜体" pressed={on.i} onClick={t("i")}><Italic /></ToolbarButton>
          <ToolbarButton aria-label="下划线" pressed={on.u} onClick={t("u")}><Underline /></ToolbarButton>
          <ToolbarSeparator />
          {([["left", "左对齐", AlignLeft], ["center", "居中", AlignCenter], ["right", "右对齐", AlignRight]] as const).map(([k, l, I]) => (
            <ToolbarButton key={k} aria-label={l} pressed={align === k} onClick={() => setAlign(k)}><I /></ToolbarButton>
          ))}
        </Toolbar>`}
      code={`<Toolbar aria-label="文字格式">
  <ToolbarButton aria-label="粗体" pressed={bold} onClick={toggleBold}><Bold /></ToolbarButton>
  <ToolbarSeparator />
  <ToolbarButton aria-label="左对齐"><AlignLeft /></ToolbarButton>
</Toolbar>`}
      props={[
        { name: 'Toolbar', type: '容器', desc: '需要 aria-label 说明这组工具的用途' },
        { name: 'ToolbarButton.pressed', type: 'boolean', desc: '开关态，设置 aria-pressed 并高亮' },
        { name: 'ToolbarButton', type: '按钮', desc: '纯图标按钮必须提供 aria-label' },
        { name: 'ToolbarSeparator / ToolbarGroup', type: '组件', desc: '分隔线与分组' },
      ]}
    />
  );
}
