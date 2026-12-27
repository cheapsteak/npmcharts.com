const { test: base, expect } = require('@playwright/test');

/**
 * Playwright's `test`, for pages with made-up data (see
 * packages/frontend/mock-api/middleware.js for the package names to use):
 * - the time is always noon on 15 December 2026
 * - requests to other sites, such as Google Analytics, are blocked
 * - a test fails when the page throws an error
 */
const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'));
    await page.route(
      url => url.origin !== new URL(baseURL).origin,
      route => route.abort(),
    );

    await use(page);

    expect(pageErrors, 'errors thrown by the page').toEqual([]);
  },
});

module.exports = { test, expect };
