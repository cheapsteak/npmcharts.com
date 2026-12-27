const { test, expect } = require('./test');

test('shows weekly downloads for an unsupported interval', async ({ page }) => {
  await page.goto('/compare/mock-flat?interval=14');

  await expect(page.locator('.legend .downloads')).toHaveText('7,000');
  await expect(page.getByLabel('weekly')).toBeChecked();
});
