import { useState } from 'react';
import { ColorPicker, ColorPickerPanel } from '../components/ui';
import { DocPage } from './DocPage';

export default function ColorPickerDoc() {
  const [a, setA] = useState('#3d6bf5');
  const [b, setB] = useState('#1f9d55');
  return (
    <DocPage
      title="ColorPicker"
      description="取色器：饱和度/明度区域、色相条、十六进制输入、预设色。两个滑块都可以聚焦，用方向键调整（Shift 加速）。十六进制输入满 6 位时实时生效，3 位简写在失焦时展开。"
      demo={
        <>
          <div className="flex flex-col gap-2">
            <ColorPicker value={a} onValueChange={setA} />
            <span className="text-xs text-muted">弹出式 · 当前 {a}</span>
          </div>
          <div className="glass rounded-xl p-3">
            <ColorPickerPanel value={b} onValueChange={setB} />
          </div>
        </>
      }
      demoCode={`const [a, setA] = useState("#3d6bf5");
const [b, setB] = useState("#1f9d55");

<div className="flex flex-col gap-2">
  <ColorPicker value={a} onValueChange={setA} />
  <span className="text-xs text-muted">弹出式 · 当前 {a}</span>
</div>
<div className="glass rounded-xl p-3">
  <ColorPickerPanel value={b} onValueChange={setB} />
</div>`}
      code={`<ColorPicker value={color} onValueChange={setColor} />

{/* 内嵌面板 */}
<ColorPickerPanel value={color} onValueChange={setColor} presets={["#3d6bf5", "#e5484d"]} />`}
      props={[
        { name: 'value', type: 'string', desc: '十六进制颜色，如 #3d6bf5' },
        { name: 'onValueChange', type: '(hex: string) => void', desc: '颜色变化，回调值为小写 6 位十六进制' },
        { name: 'presets', type: 'string[]', desc: '预设色，默认 8 个；传空数组可隐藏' },
        { name: 'ColorPickerPanel', type: '组件', desc: '不带弹层的面板，可内嵌到表单或设置页' },
      ]}
    />
  );
}
