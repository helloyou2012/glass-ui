/** 由一个主色推导出浅色 / 深色两套可访问的主题色。所有推导都以 WCAG 对比度 4.5:1 为底线。 */

type RGB = [number, number, number];
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function hexToRgb(hex: string): RGB {
  let h = hex.trim().replace('#', '');
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbToHex = ([r, g, b]: RGB) =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

export function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min,
    l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
}
export function hslToRgb([h, s, l]: [number, number, number]): RGB {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12,
    a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

const lin = (c: number) => {
  c /= 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
export const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const withL = (hex: string, l: number) => {
  const [h, s] = rgbToHsl(hexToRgb(hex));
  return rgbToHex(hslToRgb([h, s, clamp(l, 0, 100)]));
};
const lightnessOf = (hex: string) => rgbToHsl(hexToRgb(hex))[2];

/** 用于校验的背景：浅色取最亮的玻璃底，深色取弹层的 --surface（两者都是各自主题里文字对比度最不利的底） */
export const LIGHT_BG = '#f2f5fa';
export const DARK_BG = '#243654';

export interface AccentSet {
  primary: string;
  primaryHi: string;
  solid: string;
}
export interface Accent {
  light: AccentSet;
  dark: AccentSet;
}

export function deriveAccent(hex: string): Accent {
  const base = hex.startsWith('#') ? hex : `#${hex}`;
  const l0 = lightnessOf(base);

  // 实心填充（按钮底色）：白字对比度 ≥ 4.5
  let l = l0;
  while (contrast('#ffffff', withL(base, l)) < 4.5 && l > 4) l -= 1;
  const solid = withL(base, l);

  // 浅色主题里的主色（用作文字、图标、描边）
  l = l0;
  while (contrast(withL(base, l), LIGHT_BG) < 4.5 && l > 4) l -= 1;
  const lightPrimary = withL(base, l);

  // 深色主题里的主色：从不低于 58% 的亮度开始，向亮处调
  l = Math.max(l0, 58);
  while (contrast(withL(base, l), DARK_BG) < 4.5 && l < 98) l += 1;
  const darkPrimary = withL(base, l);

  return {
    light: {
      primary: lightPrimary,
      primaryHi: withL(lightPrimary, Math.min(lightnessOf(lightPrimary) + 10, 92)),
      solid,
    },
    dark: { primary: darkPrimary, primaryHi: withL(darkPrimary, Math.min(lightnessOf(darkPrimary) + 8, 96)), solid },
  };
}

export const accentPresets = [
  { id: 'blue', label: '蓝', hex: '#3d6bf5' },
  { id: 'cyan', label: '青', hex: '#0a8fb3' },
  { id: 'violet', label: '紫', hex: '#7c5cf5' },
  { id: 'green', label: '绿', hex: '#1f9d55' },
  { id: 'orange', label: '橙', hex: '#e8590c' },
  { id: 'pink', label: '玫红', hex: '#d6336c' },
  { id: 'slate', label: '石墨', hex: '#556070' },
] as const;
