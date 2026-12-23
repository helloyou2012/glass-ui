import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  applyCustomization,
  type Customization,
  customVars,
  defaultCustomization,
  loadCustomization,
  STORAGE_KEY,
  VARS_STORAGE_KEY,
} from './customize';

export type Theme = 'light' | 'dark' | 'system';
export type Palette = 'blue' | 'cyan' | 'violet' | 'green' | 'orange' | 'pink' | 'slate';
export type Accent = 'default' | 'blue' | 'cyan' | 'violet' | 'green' | 'orange' | 'pink' | 'slate';

export const THEME_STORAGE_KEY = 'glass-theme';
export const PALETTE_STORAGE_KEY = 'glass-palette';
export const ACCENT_STORAGE_KEY = 'glass-accent';

const ACCENTS: Accent[] = ['default', 'blue', 'cyan', 'violet', 'green', 'orange', 'pink', 'slate'];
const PALETTES: Palette[] = ['blue', 'cyan', 'violet', 'green', 'orange', 'pink', 'slate'];

interface ThemeContextValue {
  /** 外观模式：浅色 / 深色 / 跟随系统 */
  theme: Theme;
  /** 实际生效的外观（把 system 解析为 light 或 dark） */
  resolved: 'light' | 'dark';
  setTheme: (t: Theme) => void;
  /** 完整配色主题 */
  palette: Palette;
  setPalette: (p: Palette) => void;
  /** 全局主色覆盖：default 跟随配色主题，其余覆盖 primary / solid */
  accent: Accent;
  setAccent: (a: Accent) => void;
  /** 进阶定制：任意主色、圆角、密度、毛玻璃强度 */
  custom: Customization;
  setCustom: (patch: Partial<Customization>) => void;
  resetCustom: () => void;
}

const Ctx = createContext<ThemeContextValue>({
  theme: 'system',
  resolved: 'light',
  setTheme: () => {},
  palette: 'blue',
  setPalette: () => {},
  accent: 'default',
  setAccent: () => {},
  custom: defaultCustomization,
  setCustom: () => {},
  resetCustom: () => {},
});

const isTheme = (v: string | null): v is Theme => v === 'light' || v === 'dark' || v === 'system';
const isPalette = (v: string | null): v is Palette => v !== null && (PALETTES as string[]).includes(v);
const isAccent = (v: string | null): v is Accent => v !== null && (ACCENTS as string[]).includes(v);
const readPalette = (): Palette => {
  try {
    const stored = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (stored === 'graphite') return 'slate';
    return isPalette(stored) ? stored : 'blue';
  } catch {
    return 'blue';
  }
};

const readStored = <T extends string>(key: string, valid: (v: string | null) => v is T, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return valid(v) ? v : fallback;
  } catch {
    return fallback;
  }
};

const prefersDark = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
const resolveTheme = (theme: Theme): 'light' | 'dark' =>
  theme === 'dark' || (theme === 'system' && prefersDark()) ? 'dark' : 'light';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => readStored(THEME_STORAGE_KEY, isTheme, 'system'));
  const [palette, setPaletteState] = useState<Palette>(readPalette);
  const [accent, setAccentState] = useState<Accent>(() => readStored(ACCENT_STORAGE_KEY, isAccent, 'default'));
  const [resolved, setResolved] = useState<'light' | 'dark'>(() => resolveTheme(theme));

  const [custom, setCustomState] = useState<Customization>(loadCustomization);
  const setCustom = useCallback((patch: Partial<Customization>) => setCustomState((c) => ({ ...c, ...patch })), []);
  const resetCustom = useCallback(() => setCustomState(defaultCustomization), []);

  // 主色在浅色 / 深色下取值不同，所以随 resolved 一起重新计算
  useEffect(() => {
    const dark = resolved === 'dark';
    applyCustomization(custom, dark);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
      localStorage.setItem(
        VARS_STORAGE_KEY,
        JSON.stringify({ light: customVars(custom, false), dark: customVars(custom, true) }),
      );
    } catch {}
  }, [custom, resolved]);

  const setTheme = useCallback((t: Theme) => {
    if (isTheme(t)) setThemeState(t);
  }, []);
  const setPalette = useCallback((p: Palette) => {
    if (isPalette(p)) setPaletteState(p);
  }, []);
  const setAccent = useCallback((a: Accent) => {
    if (isAccent(a)) setAccentState(a);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const next = resolveTheme(theme);
      root.classList.toggle('dark', next === 'dark');
      root.dataset.theme = palette;
      root.dataset.accent = accent;
      root.style.colorScheme = next;
      setResolved(next);
    };
    apply();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      localStorage.setItem(PALETTE_STORAGE_KEY, palette);
      localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    } catch {}
    if (theme !== 'system') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme, palette, accent]);

  // 同步其他标签页里的切换
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && isTheme(e.newValue)) setThemeState(e.newValue);
      else if (e.key === PALETTE_STORAGE_KEY && (isPalette(e.newValue) || e.newValue === 'graphite'))
        setPaletteState(e.newValue === 'graphite' ? 'slate' : e.newValue);
      else if (e.key === ACCENT_STORAGE_KEY && isAccent(e.newValue)) setAccentState(e.newValue);
      else if (e.key === STORAGE_KEY) setCustomState(loadCustomization());
    };
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  return (
    <Ctx.Provider
      value={{
        theme,
        resolved,
        setTheme,
        palette,
        setPalette,
        accent,
        setAccent,
        custom,
        setCustom,
        resetCustom,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useTheme = () => useContext(Ctx);
