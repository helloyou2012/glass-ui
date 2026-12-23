import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/cn';
import { type Palette, type Theme, useTheme } from '../../lib/theme';
import { useSlider } from '../../lib/use-slider';
import { Select } from './select';

const modes: { v: Theme; icon: typeof Sun; label: string }[] = [
  { v: 'light', icon: Sun, label: '浅色' },
  { v: 'system', icon: Monitor, label: '跟随系统' },
  { v: 'dark', icon: Moon, label: '深色' },
];

const palettes: { value: Palette; label: string }[] = [
  { value: 'blue', label: '雾蓝' },
  { value: 'cyan', label: '青' },
  { value: 'violet', label: '紫' },
  { value: 'green', label: '绿' },
  { value: 'orange', label: '橙' },
  { value: 'pink', label: '玫红' },
  { value: 'slate', label: '石墨' },
];

const itemCls = 'focus-ring relative flex size-7 items-center justify-center rounded-md';

export function ThemeToggle() {
  const { theme, setTheme, palette, setPalette } = useTheme();
  const modeSlider = useSlider(theme);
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
      <Select
        aria-label="配色方案"
        value={palette}
        onValueChange={(v) => v && setPalette(v as Palette)}
        options={palettes}
        className="w-[88px]"
      />
    </div>
  );
}
