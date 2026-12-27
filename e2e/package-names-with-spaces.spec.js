const { test, expect } = require('./test');

test('adds several packages separated by a comma and a space', async ({
  page,
}) => {
  await page.goto('/compare/react');
  await page.getByLabel('package name').fill('vue, svelte ');
  await page.getByRole('button', { name: 'add' }).click();

  await expect(page).toHaveURL('/compare/react,vue,svelte');
  await expect(page.locator('.legend .name')).toHaveText([
    'react',
    'vue',
    'svelte',
  ]);
});

test('ignores spaces and empty names in the url', async ({ page }) => {
  await page.goto('/compare/react,%20vue,');

  await expect(page.locator('.legend .name')).toHaveText(['react', 'vue']);
  await expect(page.locator('.sub-heading .package-entry')).toHaveCount(2);
});
