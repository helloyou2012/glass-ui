import { deriveAccent } from './accent';

export type RadiusKey = 'sharp' | 'default' | 'round';
export type DensityKey = 'compact' | 'default' | 'comfortable';
export interface Customization {
  /** 主色；null 表示使用默认蓝 */
  accent: string | null;
  radius: RadiusKey;
  density: DensityKey;
  /** 玻璃填充的不透明度倍数 0.4–1.6 */
  opacity: number;
  /** 模糊强度倍数 0–2 */
  blur: number;
}
export const defaultCustomization: Customization = {
  accent: null,
  radius: 'default',
  density: 'default',
  opacity: 1,
  blur: 1,
};

export const radiusScale: Record<RadiusKey, number> = { sharp: 0.45, default: 1, round: 1.6 };
const radiusBase = { md: 0.375, lg: 0.5, xl: 0.75, '2xl': 1 } as const; // Tailwind 默认值（rem）
export const densities: Record<DensityKey, [number, number, number]> = {
  compact: [24, 28, 36],
  default: [28, 32, 40],
  comfortable: [36, 44, 48],
};

export const STORAGE_KEY = 'glass-custom';
/** 缓存当前生效的变量，index.html 的首屏脚本直接应用，避免刷新时闪回默认主题 */
export const VARS_STORAGE_KEY = 'glass-custom-vars';
export function loadCustomization(): Customization {
  try {
    return { ...defaultCustomization, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
  } catch {
    return defaultCustomization;
  }
}

/** 计算出需要覆盖的 CSS 变量（等于默认值的不输出） */
export function customVars(c: Customization, dark: boolean): Record<string, string> {
  const v: Record<string, string> = {};
  if (c.accent) {
    const a = deriveAccent(c.accent)[dark ? 'dark' : 'light'];
    v['--primary'] = a.primary;
    v['--primary-hi'] = a.primaryHi;
    v['--solid'] = a.solid;
    v['--primary-fg'] = '#ffffff';
  }
  if (c.radius !== 'default')
    for (const [k, base] of Object.entries(radiusBase))
      v[`--radius-${k}`] = `${+(base * radiusScale[c.radius]).toFixed(3)}rem`;
  if (c.density !== 'default') {
    const [s, m, l] = densities[c.density];
    v['--control-sm'] = `${s}px`;
    v['--control-md'] = `${m}px`;
    v['--control-lg'] = `${l}px`;
  }
  if (c.opacity !== 1) v['--k-opacity'] = String(c.opacity);
  if (c.blur !== 1) v['--k-blur'] = String(c.blur);
  return v;
}

const ALL_KEYS = [
  '--primary',
  '--primary-fg',
  '--primary-hi',
  '--solid',
  '--radius-md',
  '--radius-lg',
  '--radius-xl',
  '--radius-2xl',
  '--control-sm',
  '--control-md',
  '--control-lg',
  '--k-opacity',
  '--k-blur',
];
export function applyCustomization(c: Customization, dark: boolean, el: HTMLElement = document.documentElement) {
  const v = customVars(c, dark);
  for (const k of ALL_KEYS) {
    if (k in v) el.style.setProperty(k, v[k]);
    else el.style.removeProperty(k);
  }
}

/** 生成可以直接粘贴进 styles.css 的覆盖代码 */
export function exportCss(c: Customization): string {
  const shared = customVars({ ...c, accent: null }, false);
  const block = (sel: string, vars: Record<string, string>) =>
    Object.keys(vars).length
      ? `${sel} {\n${Object.entries(vars)
          .map(([k, x]) => `  ${k}: ${x}${k.startsWith('--primary') || k === '--solid' ? ' !important' : ''};`)
          .join('\n')}\n}`
      : '';
  const acc = (d: boolean) =>
    c.accent ? Object.fromEntries(Object.entries(customVars({ ...defaultCustomization, accent: c.accent }, d))) : {};
  const parts = [block(':root', { ...acc(false), ...shared }), block('.dark', acc(true))].filter(Boolean);
  return parts.length
    ? `/* Glass UI 主题覆盖：放在 glass.css 之后；带 !important 以盖过 data-theme / data-accent */\n${parts.join('\n\n')}`
    : '/* 当前是默认主题，无需覆盖 */';
}
