const { test, expect } = require('./test');

test('draws a range that ends before today', async ({ page }) => {
  await page.goto('/compare/mock-flat?end=30&interval=1');

  await expect(page.locator('.legend .date:visible')).toHaveText(
    'Sunday November 15th, 2026',
  );
  await expect(page.locator('.legend .downloads')).toHaveText('1,000');
});
