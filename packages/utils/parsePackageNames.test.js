import { parsePackageNames } from './parsePackageNames';

test.each([
  ['react', ['react']],
  ['react,@angular/core', ['react', '@angular/core']],
  [' react, vue ', ['react', 'vue']],
  ['react vue', ['react', 'vue']],
  ['react,,vue,', ['react', 'vue']],
  [' , ', []],
])('parsePackageNames(%j)', (input, expected) => {
  expect(parsePackageNames(input)).toEqual(expected);
});
