import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from '../components/ui';
import { ACCENT_STORAGE_KEY, PALETTE_STORAGE_KEY, THEME_STORAGE_KEY, ThemeProvider, useTheme } from '../lib/theme';

const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.accent;
  delete document.documentElement.dataset.glass;
  document.documentElement.style.colorScheme = '';
});

function AccentProbe() {
  const { accent, setAccent } = useTheme();
  return (
    <button type="button" onClick={() => setAccent('cyan')}>
      {accent}
    </button>
  );
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

function renderToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );
}

describe('ThemeProvider + ThemeToggle', () => {
  it('默认使用系统外观与雾蓝配色，并写入 localStorage', async () => {
    renderToggle();
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('blue'));
    expect(screen.getByRole('radio', { name: '跟随系统' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('combobox', { name: '配色方案' })).toHaveTextContent('雾蓝');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('blue');
  });

  it('切换外观与完整配色方案，并持久化', async () => {
    const user = userEvent.setup();
    renderToggle();
    await user.click(screen.getByRole('radio', { name: '深色' }));
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(true));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('combobox', { name: '配色方案' }));
    await user.click(await screen.findByRole('option', { name: '青' }));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('cyan'));
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('cyan');
    await user.click(screen.getByRole('combobox', { name: '配色方案' }));
    await user.click(await screen.findByRole('option', { name: '石墨' }));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('slate'));
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('slate');

    await user.click(screen.getByRole('radio', { name: '浅色' }));
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(false));
  });

  it('读取已保存的配色与外观', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    localStorage.setItem(PALETTE_STORAGE_KEY, 'slate');
    renderToggle();
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.dataset.theme).toBe('slate');
    });
    expect(screen.getByRole('radio', { name: '深色' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('combobox', { name: '配色方案' })).toHaveTextContent('石墨');
  });

  it('为七套完整配色提供可选项，并迁移旧版石墨偏好', async () => {
    localStorage.setItem(PALETTE_STORAGE_KEY, 'graphite');
    renderToggle();
    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('slate');
      expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('slate');
    });
    await userEvent.click(screen.getByRole('combobox', { name: '配色方案' }));
    for (const name of ['雾蓝', '青', '紫', '绿', '橙', '玫红', '石墨']) {
      expect(screen.getByRole('option', { name })).toBeInTheDocument();
    }
  });

  it('忽略无效的本地存储值', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    localStorage.setItem(PALETTE_STORAGE_KEY, 'sunset');
    localStorage.setItem(ACCENT_STORAGE_KEY, 'invalid');
    renderToggle();
    await waitFor(() => expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system'));
    expect(localStorage.getItem(PALETTE_STORAGE_KEY)).toBe('blue');
    expect(localStorage.getItem(ACCENT_STORAGE_KEY)).toBe('default');
    expect(document.documentElement.dataset.theme).toBe('blue');
    expect(document.documentElement.dataset.accent).toBe('default');
  });

  it('主色全局生效并持久化', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <AccentProbe />
      </ThemeProvider>,
    );
    await waitFor(() => expect(document.documentElement.dataset.accent).toBe('default'));
    await user.click(screen.getByRole('button', { name: 'default' }));
    await waitFor(() => expect(document.documentElement.dataset.accent).toBe('cyan'));
    expect(localStorage.getItem(ACCENT_STORAGE_KEY)).toBe('cyan');
    expect(screen.getByRole('button', { name: 'cyan' })).toBeInTheDocument();
  });

  it('跟随系统时响应系统配色变化', async () => {
    let matches = false;
    const listeners = new Set<() => void>();
    window.matchMedia = ((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addEventListener: (_e: string, fn: () => void) => {
        listeners.add(fn);
      },
      removeEventListener: (_e: string, fn: () => void) => {
        listeners.delete(fn);
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
    renderToggle();
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(false));
    act(() => {
      matches = true;
      for (const fn of listeners) fn();
    });
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(true));
    act(() => {
      matches = false;
      for (const fn of listeners) fn();
    });
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(false));
  });

  it('其他标签页修改 localStorage 时同步', async () => {
    renderToggle();
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('blue'));
    act(() => {
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
      localStorage.setItem(PALETTE_STORAGE_KEY, 'slate');
      localStorage.setItem(ACCENT_STORAGE_KEY, 'violet');
      dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'dark' }));
      dispatchEvent(new StorageEvent('storage', { key: PALETTE_STORAGE_KEY, newValue: 'slate' }));
      dispatchEvent(new StorageEvent('storage', { key: ACCENT_STORAGE_KEY, newValue: 'violet' }));
    });
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.dataset.theme).toBe('slate');
      expect(document.documentElement.dataset.accent).toBe('violet');
    });
    expect(screen.getByRole('combobox', { name: '配色方案' })).toHaveTextContent('石墨');
  });
});
