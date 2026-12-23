import { describe, expect, it } from 'vitest';
import css from '../styles.css?raw';

describe('毛玻璃降级样式', () => {
  it('两个主题都定义了不透明等价色', () => {
    for (const theme of [
      /:root\s*{[^}]*--glass-solid:[^}]*--glass-strong-solid:/s,
      /\.dark\s*{[^}]*--glass-solid:[^}]*--glass-strong-solid:/s,
    ])
      expect(css).toMatch(theme);
  });
  it('三种降级入口都使用等价色，不再另行换色', () => {
    const fallbacks = css.match(/--blur: none;[^}]*}/g) ?? [];
    expect(fallbacks).toHaveLength(3);
    for (const f of fallbacks) {
      expect(f).toContain('--glass: var(--glass-solid)');
      expect(f).toContain('--glass-strong: var(--glass-strong-solid)');
      expect(f).not.toContain('color-mix');
    }
  });
  it('等价色确实是正常状态叠在背景上的结果（浅色，容差 2）', () => {
    const match = (re: RegExp) => {
      const m = css.match(re);
      if (!m) throw new Error(`样式未匹配：${re}`);
      return m;
    };
    const v = (name: string) => match(new RegExp(`:root\\s*{[^}]*${name}:\\s*(#[0-9a-f]{6})`, 's'))[1];
    const hex = (value: string) => (value.slice(1).match(/../g) ?? []).map((h: string) => parseInt(h, 16));
    const bg = hex(v('--bg'));
    const mix = (a: number) => bg.map((b: number) => Math.round(255 * a + b * (1 - a)));
    const glass = match(/:root\s*{[^}]*--glass:\s*rgb\(255 255 255 \/ calc\(([\d.]+) \*/s)[1];
    const strong = match(/:root\s*{[^}]*--glass-strong:\s*rgb\(255 255 255 \/ calc\(([\d.]+) \*/s)[1];
    hex(v('--glass-solid')).forEach((c, i) => {
      expect(Math.abs(c - mix(+glass)[i])).toBeLessThanOrEqual(2);
    });
    hex(v('--glass-strong-solid')).forEach((c, i) => {
      expect(Math.abs(c - mix(+strong)[i])).toBeLessThanOrEqual(2);
    });
  });
  it('七套配色都定义了浅色与深色完整主题变量', () => {
    for (const theme of ['cyan', 'violet', 'green', 'orange', 'pink', 'slate']) {
      for (const mode of ['', '.dark']) {
        const match = css.match(new RegExp(`html\\[data-theme='${theme}'\\]${mode}\\s*{([^}]*)}`, 's'));
        expect(match, `${theme}${mode}`).not.toBeNull();
        for (const token of ['--bg:', '--fg:', '--primary:', '--glass:', '--surface:', '--glass-solid:'])
          expect(match?.[1]).toContain(token);
      }
    }
    for (const token of ['--bg:', '--fg:', '--primary:', '--glass:', '--surface:', '--glass-solid:']) {
      expect(css.match(new RegExp(`:root\\s*{[^}]*${token}`, 's'))).not.toBeNull();
      expect(css.match(new RegExp(`\\.dark\\s*{[^}]*${token}`, 's'))).not.toBeNull();
    }
  });
  it('所有浅色主题的关闭态 Switch 使用浅灰轨道，石墨深色保留专属对比色', () => {
    expect(css).toMatch(/html:not\(\.dark\)\s*\[role='switch'\]:not\(\[data-checked\]\)\s*{/);
    expect(css).toMatch(/html:not\(\.dark\)\s*\[role='switch'\]:not\(\[data-checked\]\)\s*> span\s*{/);
    expect(css).toMatch(/html\[data-theme='slate'\]\.dark\s*\[role='switch'\]:not\(\[data-checked\]\)\s*{/);
    expect(css).toContain('background-color: #e5e7eb');
    expect(css).toMatch(/html:not\(\.dark\)\s*\[role='switch'\]:not\(\[data-checked\]\)\s*{[^}]*border:\s*0;/);
    expect(css).toContain('background-color: #3f3f46');
    expect(css).toContain('border: 1px solid #71717a');
    expect(css).toContain('background-color: #09090b');
  });
  it('浅色模式 Tabs 标签栏使用浅灰背景和同色边框', () => {
    expect(css).toMatch(
      /html:not\(\.dark\)\s*\[role='tablist'\]\s*{\s*background-color:\s*#f3f4f6;\s*border:\s*1px solid #f3f4f6;/,
    );
  });
  it('浅色模式 Segmented 使用与 Tabs 相同的浅灰背景和同色边框', () => {
    expect(css).toMatch(
      /html:not\(\.dark\)\s*\.segmented\s*{\s*background-color:\s*#f3f4f6;\s*border:\s*1px solid #f3f4f6;/,
    );
  });
  it('主色覆盖为四种 accent 定义了浅色与深色变量', () => {
    for (const name of ['blue', 'cyan', 'violet', 'green']) {
      expect(css).toMatch(new RegExp(`html\\[data-accent='${name}'\\]\\s*{[^}]*--primary:[^}]*--solid:`, 's'));
      expect(css).toMatch(new RegExp(`html\\[data-accent='${name}'\\]\\.dark\\s*{[^}]*--primary:[^}]*--solid:`, 's'));
    }
  });
});
