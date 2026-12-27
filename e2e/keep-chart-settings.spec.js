const { test, expect } = require('./test');

const path = '/compare/react,vue?start=100&interval=1&log=true';

test('keeps the chart settings in minimal mode', async ({ page }) => {
  await page.goto(path);
  await page.getByText('enter minimal mode').click();

  await expect(page).toHaveURL(`${path}&minimal=true`);
});

test('shares the chart settings, but no other parameters', async ({ page }) => {
  const getSharedUrl = async () => {
    const href = await page.getByText('this chart').getAttribute('href');
    return new URL(href).searchParams.get('url');
  };

  await page.goto(`${path}&utm_source=x`);
  expect(await getSharedUrl()).toBe(`https://npmcharts.com${path}`);

  await page.goto('/compare/react');
  expect(await getSharedUrl()).toBe('https://npmcharts.com/compare/react');
});
