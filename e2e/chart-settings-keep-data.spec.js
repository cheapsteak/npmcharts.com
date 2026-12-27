const { test, expect } = require('./test');

const countDownloadRequests = page => {
  const requests = [];
  page.on('request', request => {
    if (request.url().includes('/downloads/range/')) requests.push(request);
  });
  return () => requests.length;
};

test('keeps the homepage comparison when a setting changes', async ({
  page,
}) => {
  await page.goto('/');
  const names = page.locator('.legend .name');
  await expect(names.first()).toBeVisible();
  const initialNames = await names.allTextContents();

  for (const label of ['daily', 'monthly', 'log scale', 'weekly']) {
    await page.getByLabel(label).click();
    await expect(page.getByLabel(label)).toBeChecked();
    await expect(names).toHaveText(initialNames);
  }
});

test('only downloads the data again when the date range changes', async ({
  page,
}) => {
  const getRequestCount = countDownloadRequests(page);
  await page.goto('/compare/react,vue');
  await expect(page.locator('.legend .name')).toHaveCount(2);
  expect(getRequestCount()).toBe(1);

  await page.getByLabel('daily').click();
  await page.getByLabel('log scale').click();
  await expect(page).toHaveURL('/compare/react,vue?interval=1&log=true');
  await expect(page.locator('.legend .name')).toHaveCount(2);
  expect(getRequestCount()).toBe(1);

  await page.evaluate(() => window.router.push('/compare/react,vue?start=100'));
  await expect.poll(getRequestCount).toBe(2);
});
