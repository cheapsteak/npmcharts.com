// DefinitelyTyped publishes the types of a scoped package `@scope/name` as
// `@types/scope__name`, and those of `name` as `@types/name`.
export const getTypesPackageName = (packageName: string): string =>
  '@types/' +
  (packageName.startsWith('@')
    ? packageName.slice(1).replace('/', '__')
    : packageName);
