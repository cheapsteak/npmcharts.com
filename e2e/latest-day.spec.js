const fs = require('fs');
const { test, expect } = require('./test');

// npm has the downloads of today for mock-today, but not yet for mock-flat
for (const names of ['mock-today,mock-flat', 'mock-flat,mock-today']) {
  test(`shows the same days for each package of ${names}`, async ({ page }) => {
    await page.goto(`/compare/${names}`);
    await expect(
      page.locator('.legend .module', { hasText: 'mock-flat' }),
    ).toContainText('7,000');

    const downloadPromise = page.waitForEvent('download');
    await page.getByLabel(/^export chart/).selectOption('csv');
    const path = await (await downloadPromise).path();
    const lines = fs.readFileSync(path, 'utf8').split('\n');
    expect(lines[lines.length - 1]).toMatch(/^12\/14\/2026,\d+,\d+$/);
  });
}
