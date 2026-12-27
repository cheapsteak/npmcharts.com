# npmcharts.com

A static React app (`packages/frontend`) with a small Cloudflare Worker for `/api/*` (`worker`).
`packages/server` is the old Express server, which is no longer deployed.

## Check your changes

Run `pnpm install` once, then before you open a pull request:

1. `pnpm lint` and `pnpm test` (unit tests)
2. `pnpm test:e2e` (browser tests in `e2e/`, starts the app by itself)
3. Look at what you changed in the running app, as described below

### Look at the app

`pnpm dev:mock` serves the app on http://localhost:9002 with made-up download data, so it works without
access to npm. Run it in the background. While it runs, `pnpm test:e2e` uses it too. Set `PORT` for both
commands if another checkout already uses the port.

Drive it with Playwright's command line, `pnpm -s browser <command>`:

```sh
pnpm -s browser open http://localhost:9002/compare/react,vue
pnpm -s browser snapshot                               # the page as text, with a ref for each element
pnpm -s browser click "getByLabel('log scale')"        # or a ref, such as e15
pnpm -s browser console                                # errors and logs
pnpm -s browser screenshot --filename=test-results/chart.png
pnpm -s browser close
```

`pnpm -s browser --help` lists the other commands. A failed request to google-analytics.com is normal.

Any valid package name has data, and the same name always has the same numbers. Some names are special,
such as `mock-missing` (does not exist), `mock-flat` (1,000 downloads every day), `mock-today` (today's
downloads are in already) and `mock-slow`. They are explained in `packages/frontend/mock-api/middleware.js`;
add one there when a bug needs data that the app can't get yet.

The made-up data only imitates npm. To check how the real APIs behave, use `pnpm dev`, or the live site.

### Add a browser test

Add one for each bug you fix or feature you add, and see it fail without your change. Import `test` from
`e2e/test.js` rather than from Playwright: it fixes the date, blocks other sites, and fails the test when
the page throws an error.
