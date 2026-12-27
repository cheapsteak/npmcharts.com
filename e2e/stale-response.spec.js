const { test, expect } = require('./test');

test('ignores a slow response of the previous comparison', async ({ page }) => {
  await page.goto('/compare/react');
  await expect(page.locator('.legend .name')).toHaveText(['react']);

  const slowResponse = page.waitForResponse(/downloads.*mock-slow/);
  await page.evaluate(() => window.router.push('/compare/mock-slow'));
  await expect(page.locator('main')).toHaveClass(/loading/);
  await page.evaluate(() => window.router.push('/compare/vue'));
  await expect(page.locator('.legend .name')).toHaveText(['vue']);

  await (await slowResponse).finished();
  // give the app time to handle the response
  await page.waitForTimeout(300);
  await expect(page.locator('.legend .name')).toHaveText(['vue']);
});
