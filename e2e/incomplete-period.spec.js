const { test, expect } = require('./test');

const getCounts = page =>
  page
    .locator('.nv-focus .nv-linesWrap .nv-series-0')
    .first()
    .evaluate(element => element.__data__.values.map(({ count }) => count));

test('starts at the first complete week or month', async ({ page }) => {
  await page.goto('/compare/mock-flat');
  await expect(page.locator('.legend .downloads')).toHaveText('7,000');
  expect(await getCounts(page)).toEqual(Array(52).fill(7000));

  await page.goto('/compare/mock-flat?interval=30');
  await expect(page.locator('.legend .downloads')).toHaveText('30,000');
  expect(await getCounts(page)).toEqual(Array(12).fill(30000));
});

test('shows a range that is shorter than the interval', async ({ page }) => {
  await page.goto('/compare/mock-flat?start=3');

  await expect(page.locator('.legend .downloads')).toHaveText('3,000');
});
