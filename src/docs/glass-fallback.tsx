import { useEffect, useState } from 'react';
import { Card, CardDescription, CardTitle, Switch } from '../components/ui';
import { DocPage } from './DocPage';

function Demo() {
  const [glass, setGlass] = useState(() => document.documentElement.dataset.glass !== 'off');
  useEffect(() => {
    if (glass) delete document.documentElement.dataset.glass;
    else document.documentElement.dataset.glass = 'off';
    try {
      localStorage.setItem('glass-transparency', glass ? 'on' : 'off');
    } catch {}
  }, [glass]);
  return (
    <div className="w-full">
      <Switch label={glass ? '毛玻璃：开' : '毛玻璃：关（不透明降级）'} checked={glass} onCheckedChange={setGlass} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Card>
          <CardTitle>半透明面板</CardTitle>
          <CardDescription>关闭后变为不透明底色，布局与颜色层次不变。</CardDescription>
        </Card>
        <Card strong>
          <CardTitle>强玻璃面板</CardTitle>
          <CardDescription>选中块、分段控件的底色同样会降级。</CardDescription>
        </Card>
      </div>
    </div>
  );
}

export default function GlassFallbackDoc() {
  return (
    <DocPage
      title="毛玻璃降级与性能"
      description="backdrop-filter 在低端设备上开销较大，部分浏览器也不支持。这套样式在三种情况下自动降级，也可以手动关闭。降级只改 CSS 变量，不影响布局。"
      demo={<Demo />}
      demoCode={`function Demo() {
  const [glass, setGlass] = useState(() => document.documentElement.dataset.glass !== "off");
  useEffect(() => {
    if (glass) delete document.documentElement.dataset.glass;
    else document.documentElement.dataset.glass = "off";
    try {
      localStorage.setItem("glass-transparency", glass ? "on" : "off");
    } catch {}
  }, [glass]);
  return (
    <div className="w-full">
      <Switch
        label={glass ? "毛玻璃：开" : "毛玻璃：关（不透明降级）"}
        checked={glass}
        onCheckedChange={setGlass}
      />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Card>
          <CardTitle>半透明面板</CardTitle>
          <CardDescription>关闭后变为不透明底色，布局与颜色层次不变。</CardDescription>
        </Card>
        <Card strong>
          <CardTitle>强玻璃面板</CardTitle>
          <CardDescription>选中块、分段控件的底色同样会降级。</CardDescription>
        </Card>
      </div>
    </div>
  );
}`}
      code={`/* 自动降级的三种情况 */
@media (prefers-reduced-transparency: reduce)   系统开启“降低透明度”
@supports not (backdrop-filter: blur(1px))       浏览器不支持
html[data-glass="off"]                           手动关闭（本页开关）

/* 降级时的变量覆盖 */
--blur: none;
--glass: var(--glass-solid);          /* 半透明填充叠在背景上的不透明等价色 */
--glass-strong: var(--glass-strong-solid);

/* 高对比度：prefers-contrast: more 时加深边框与次要文字 */

/* 性能建议 */
// 页面里同时可见的模糊层尽量少；长列表里的每一行不要用 .glass
// 大面积背景用 .glass，小元素（徽标、标签）用纯色即可`}
      props={[
        { name: '--blur / --blur-strong', type: 'filter', desc: '.glass / .glass-strong 使用的模糊，降级时为 none' },
        {
          name: 'data-glass',
          type: '"off"',
          desc: '加在 <html> 上手动关闭毛玻璃，index.html 的防闪烁脚本会读取 localStorage',
        },
      ]}
    />
  );
}
