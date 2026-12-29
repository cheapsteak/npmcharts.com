const { test, expect } = require('./test');

// npm counts the downloads of a day in UTC, so a release belongs to its day in
// UTC too. The latest release of each mock package is at 2026-12-05T12:00Z,
// which is already 6 December in Auckland.
for (const timezoneId of ['UTC', 'Pacific/Auckland', 'Pacific/Pago_Pago']) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });

    test('shows a release on its day in UTC', async ({ page }) => {
      await page.goto('/compare/mock-flat?interval=1');
      const release = page.locator('.nv-point[releases="1.11.0"]').first();
      await expect(release).toBeAttached();

      const day = await release.evaluate(node => {
        const { day } = node.__data__[0];
        return [day.getFullYear(), day.getMonth() + 1, day.getDate()];
      });
      expect(day).toEqual([2026, 12, 5]);
    });
  });
}
