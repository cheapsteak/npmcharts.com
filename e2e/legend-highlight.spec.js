const { test, expect } = require('./test');

test('highlights the line of the hovered package', async ({ page }) => {
  await page.goto('/compare/mock-missing,react,vue');

  for (const name of ['react', 'vue']) {
    await page.locator('.legend .module', { hasText: name }).hover();

    const focusedNames = await page
      .locator('.nv-focus .nv-groups .nv-series--focused')
      .evaluateAll(elements => elements.map(element => element.__data__.key));
    expect(new Set(focusedNames)).toEqual(new Set([name]));
  }
});
