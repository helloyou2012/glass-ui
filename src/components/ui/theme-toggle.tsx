import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/cn';
import { type Palette, type Theme, useTheme } from '../../lib/theme';
import { useSlider } from '../../lib/use-slider';

const modes: { v: Theme; icon: typeof Sun; label: string }[] = [
  { v: 'light', icon: Sun, label: '浅色' },
  { v: 'system', icon: Monitor, label: '跟随系统' },
  { v: 'dark', icon: Moon, label: '深色' },
];

const palettes: { v: Palette; label: string; swatch: string }[] = [
  { v: 'blue', label: '雾蓝', swatch: 'bg-[linear-gradient(135deg,#dbe8ff_0_50%,#3d6bf5_50%)]' },
  { v: 'graphite', label: '石墨', swatch: 'bg-[linear-gradient(135deg,#f5f5f5_0_50%,#1c1c1e_50%)]' },
];

const itemCls = 'focus-ring relative flex size-7 items-center justify-center rounded-md';

export function ThemeToggle() {
  const { theme, setTheme, palette, setPalette } = useTheme();
  const modeSlider = useSlider(theme);
  const paletteSlider = useSlider(palette);
  return (
    <div className="inline-flex items-center gap-1.5">
      <RadioGroup
        className="glass relative inline-flex rounded-lg p-0.5"
        aria-label="外观"
        value={theme}
        onValueChange={(v) => setTheme(v as Theme)}
      >
        {modeSlider.indicator}
        {modes.map(({ v, icon: Icon, label }) => (
          <Radio.Root
            key={v}
            ref={modeSlider.ref(v)}
            value={v}
            aria-label={label}
            title={label}
            className={cn(itemCls, theme === v ? 'text-fg' : 'text-muted hover:text-fg')}
          >
            <Icon className="relative size-3.5" />
          </Radio.Root>
        ))}
      </RadioGroup>
      <RadioGroup
        className="glass relative inline-flex rounded-lg p-0.5"
        aria-label="配色"
        value={palette}
        onValueChange={(v) => setPalette(v as Palette)}
      >
        {paletteSlider.indicator}
        {palettes.map(({ v, label, swatch }) => (
          <Radio.Root key={v} ref={paletteSlider.ref(v)} value={v} aria-label={label} title={label} className={itemCls}>
            <span
              className={cn('relative size-3.5 rounded-[4px] border border-black/15 dark:border-white/20', swatch)}
            />
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  );
}
