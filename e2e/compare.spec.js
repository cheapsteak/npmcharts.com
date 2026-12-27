const fs = require('fs');
const { test, expect } = require('./test');

const legendRow = (page, packageName) =>
  page.locator('.legend .module', {
    has: page.getByText(packageName, { exact: true }),
  });
const chartLines = page =>
  page.locator('.nv-focus .nv-linesWrap .nv-groups path.nv-line');

test('draws a line and a legend row for each package', async ({ page }) => {
  await page.goto('/compare/react,vue,@angular/core');

  await expect(chartLines(page)).toHaveCount(3);
  await expect(page.locator('.legend .name')).toHaveText([
    'react',
    'vue',
    '@angular/core',
  ]);
});

test('sums the downloads of the chosen interval', async ({ page }) => {
  await page.goto('/compare/mock-flat');
  const downloads = legendRow(page, 'mock-flat').locator('.downloads');
  await expect(downloads).toHaveText('7,000');

  await page.getByLabel('daily').click();
  await expect(page).toHaveURL('/compare/mock-flat?interval=1');
  await expect(downloads).toHaveText('1,000');

  await page.getByLabel('monthly').click();
  await expect(page).toHaveURL('/compare/mock-flat?interval=30');
  await expect(downloads).toHaveText('30,000');
});

test('adds and removes a package', async ({ page }) => {
  await page.goto('/compare/react');
  await expect(chartLines(page)).toHaveCount(1);

  await page.getByLabel('package name').fill('vue');
  await page.getByRole('button', { name: 'add' }).click();
  await expect(page).toHaveURL('/compare/react,vue');
  await expect(chartLines(page)).toHaveCount(2);

  await page.getByTitle("remove 'react' from comparison").click();
  await expect(page).toHaveURL('/compare/vue');
  await expect(page.locator('.legend .name')).toHaveText(['vue']);
});

test('switches to a log scale', async ({ page }) => {
  await page.goto('/compare/react,vue');
  await expect(chartLines(page)).toHaveCount(2);
  const linearPath = await chartLines(page)
    .first()
    .getAttribute('d');

  await page.getByLabel('log scale').click();

  await expect(page).toHaveURL('/compare/react,vue?log=true');
  await expect(chartLines(page)).toHaveCount(2);
  await expect(chartLines(page).first()).not.toHaveAttribute('d', linearPath);
});

test('exports the chart as csv', async ({ page }) => {
  await page.goto('/compare/mock-flat,react');
  await expect(chartLines(page)).toHaveCount(2);

  const downloadPromise = page.waitForEvent('download');
  await page.getByLabel(/^export chart/).selectOption('csv');
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('mock-flat,react.csv');
  const lines = fs.readFileSync(await download.path(), 'utf8').split('\n');
  expect(lines[0]).toBe('Date,mock-flat,react');
  expect(lines[lines.length - 1]).toMatch(/^12\/14\/2026,1000,\d+$/);
});

test('shows a comparison on the homepage', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('.legend .module').first()).toBeVisible();
});
