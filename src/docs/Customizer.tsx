import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardTitle,
  Checkbox,
  ColorPicker,
  Input,
  Progress,
  Segmented,
  Slider,
  Switch,
  Tabs,
} from '../components/ui';
import { accentPresets } from '../lib/accent';
import { cn } from '../lib/cn';
import { type DensityKey, exportCss, type RadiusKey } from '../lib/customize';
import { useTheme } from '../lib/theme';
import { Highlight } from './Highlight';

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
    <div className="w-20 shrink-0 text-[13px] text-muted">{label}</div>
    <div className="min-w-0 flex-1">{children}</div>
  </div>
);
const num = (v: number | readonly number[]) => (Array.isArray(v) ? v[0] : (v as number));

export function Customizer() {
  const { custom, setCustom, resetCustom, setAccent } = useTheme();
  const accent = custom.accent ?? accentPresets[0].hex;
  const active = (hex: string) => accent.toLowerCase() === hex.toLowerCase();

  return (
    <div className="grid w-full gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-4">
        <Row label="主色">
          <div className="flex flex-wrap items-center gap-2">
            {accentPresets.map((p) => (
              <button
                type="button"
                key={p.id}
                aria-label={`主色 ${p.label}`}
                aria-pressed={active(p.hex)}
                onClick={() => {
                  if (p.id === 'blue') setAccent('default');
                  setCustom({ accent: p.id === 'blue' ? null : p.hex });
                }}
                className={cn(
                  'focus-ring size-7 rounded-full border-2 transition-transform hover:scale-110',
                  active(p.hex) ? 'border-fg' : 'border-transparent',
                )}
                style={{ background: p.hex }}
              />
            ))}
            <ColorPicker value={accent} onValueChange={(hex) => setCustom({ accent: hex })} presets={[]} />
          </div>
        </Row>
        <Row label="圆角">
          <Segmented
            value={custom.radius}
            onValueChange={(v) => setCustom({ radius: v as RadiusKey })}
            options={[
              { value: 'sharp', label: '锐利' },
              { value: 'default', label: '默认' },
              { value: 'round', label: '圆润' },
            ]}
          />
        </Row>
        <Row label="密度">
          <Segmented
            value={custom.density}
            onValueChange={(v) => setCustom({ density: v as DensityKey })}
            options={[
              { value: 'compact', label: '紧凑' },
              { value: 'default', label: '默认' },
              { value: 'comfortable', label: '宽松（触屏）' },
            ]}
          />
        </Row>
        <Row label="玻璃不透明">
          <div className="flex items-center gap-3">
            <Slider
              min={0.4}
              max={1.6}
              step={0.05}
              value={custom.opacity}
              onValueChange={(v) => setCustom({ opacity: num(v) })}
            />
            <span className="w-10 text-right text-xs tabular-nums text-muted">{custom.opacity.toFixed(2)}×</span>
          </div>
        </Row>
        <Row label="模糊强度">
          <div className="flex items-center gap-3">
            <Slider min={0} max={2} step={0.1} value={custom.blur} onValueChange={(v) => setCustom({ blur: num(v) })} />
            <span className="w-10 text-right text-xs tabular-nums text-muted">{custom.blur.toFixed(1)}×</span>
          </div>
        </Row>
        <div>
          <Button variant="glass" size="sm" icon={<RotateCcw className="size-3.5" />} onClick={resetCustom}>
            恢复默认
          </Button>
        </div>
        <p className="text-xs text-muted">
          设置会保存在浏览器里。主色会按浅色与深色分别推导，保证文字与按钮对比度不低于
          4.5:1（对任意颜色都成立，包括很浅或很深的颜色）。
        </p>
        <div className="text-xs text-muted">导出的 CSS（放在 glass.css 之后）</div>
        <Highlight code={exportCss(custom)} lang="tsx" className="glass rounded-lg" />
      </div>

      <div className="flex flex-col gap-3">
        <div className="text-xs text-muted">实时预览</div>
        <Card strong className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <CardTitle>预览</CardTitle>
            <Badge tone="blue">进行中</Badge>
          </div>
          <CardDescription className="mt-0">改动左侧设置，这里和整个页面同时变化。</CardDescription>
          <Input placeholder="输入框" />
          <div className="flex flex-wrap items-center gap-2">
            <Button>主要</Button>
            <Button variant="glass">玻璃</Button>
            <Button variant="ghost">幽灵</Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Switch label="开关" defaultChecked />
            <Checkbox label="复选" defaultChecked />
          </div>
          <Progress value={64} label="进度" />
          <Tabs
            items={[
              { value: 'a', label: '概览', content: '内容 A' },
              { value: 'b', label: '设置', content: '内容 B' },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
