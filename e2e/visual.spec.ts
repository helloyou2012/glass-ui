import { expect, test } from '@playwright/test';

// 视觉回归：毛玻璃最容易在改动中悄悄变样。首次运行 `npx playwright test --update-snapshots` 生成基准图。
const pages = ['home', 'button', 'tabs', 'select', 'dialog', 'stepper', 'table', 'chart', 'dashboard'];

for (const theme of ['light', 'dark'] as const) {
  for (const id of pages) {
    test(`${id} · ${theme}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('glass-theme', t), theme);
      await page.goto(id === 'home' ? '/' : `/${id}`);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${id}-${theme}.png`, { fullPage: id === 'home' });
    });
  }
}

test('Select 弹层不透明', async ({ page }) => {
  await page.goto('/select');
  await page.getByRole('combobox').first().click();
  const bg = await page.getByRole('listbox').evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).not.toMatch(/rgba\(.*, 0(\.\d+)?\)$/);
});
