const { test, expect } = require('./test');

test('shows a message instead of the chart for a missing package', async ({
  page,
}) => {
  for (const name of ['mock-missing', '@mock/mock-missing']) {
    await page.goto(`/compare/${name}`);

    await expect(page.getByRole('alert')).toContainText(
      `No download data found for ${name}.`,
    );
    await expect(page.locator('main')).not.toHaveClass(/loading/);
    await expect(page.locator('#chart')).toHaveCount(0);
  }
});

test('draws the other packages when one is missing', async ({ page }) => {
  // more than a year takes several requests, which are merged
  for (const search of ['', '?start=800']) {
    await page.goto(`/compare/mock-missing,react${search}`);

    await expect(page.locator('.legend .name')).toHaveText(['react']);
    await expect(page.getByRole('alert')).toContainText('mock-missing');
  }
});

test('removes the message when another comparison is opened', async ({
  page,
}) => {
  await page.goto('/compare/mock-missing');
  await expect(page.getByRole('alert')).toBeVisible();

  await page.evaluate(() => window.router.push('/compare/react'));

  await expect(page.locator('.legend .name')).toHaveText(['react']);
  await expect(page.getByRole('alert')).toHaveCount(0);
});
