const { getTypesPackageName } = require('./getTypesPackageName');

test('getTypesPackageName prefixes an unscoped package with @types/', () => {
  expect(getTypesPackageName('express')).toBe('@types/express');
});

test('getTypesPackageName maps @scope/name to @types/scope__name', () => {
  expect(getTypesPackageName('@koa/cors')).toBe('@types/koa__cors');
  expect(getTypesPackageName('@mapbox/mapbox-gl-draw')).toBe(
    '@types/mapbox__mapbox-gl-draw',
  );
});
