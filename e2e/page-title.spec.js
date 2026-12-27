const { test, expect } = require('./test');

test('has a title for each comparison', async ({ page }) => {
  await page.goto('/compare/react,vue');
  await expect(page).toHaveTitle(
    'Compare npm downloads for react and vue - npmcharts 📈',
  );

  await page.getByTitle("remove 'vue' from comparison").click();
  await expect(page).toHaveTitle('react download trends - npmcharts 📈');

  await page.getByTitle('npmcharts', { exact: true }).click();
  await expect(page).toHaveTitle(
    'Compare download trends of npm packages - npmcharts 📈',
  );
});
