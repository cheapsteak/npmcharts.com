// Sends the app's API requests to the made-up data of ./middleware.js.
// Only part of the bundle in mock mode (`yarn dev:mock`), see webpack.config.js.
// Must load before the app: isomorphic-fetch keeps a reference to window.fetch.
const mockedOrigins = {
  'https://api.npmjs.org': '/__mock/npm',
  'https://bundlephobia.com': '/__mock/bundlephobia',
};

const originalFetch = window.fetch;

window.fetch = (input, init = {}) => {
  const url = new URL(input, window.location.origin);
  const mockPath = mockedOrigins[url.origin];
  const isMocked = mockPath || url.pathname.startsWith('/api/');
  if (!isMocked) return originalFetch(input, init);

  return originalFetch(`${mockPath || ''}${url.pathname}${url.search}`, {
    ...init,
    headers: {
      ...init.headers,
      // lets a test that sets the page's clock decide what day it is
      'x-mock-now': new Date(Date.now()).toISOString(),
    },
  });
};
