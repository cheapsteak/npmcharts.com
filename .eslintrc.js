module.exports = {
  globals: {
    ga: false,
  },
  extends: ['react-app', 'prettier'],
  plugins: ['prettier'],
  rules: {
    'prettier/prettier': 'error',
    // not needed with the automatic JSX runtime, see babel.config.js
    'react/react-in-jsx-scope': 'off',
  },
  overrides: [
    {
      // prettier 1 cannot parse the `satisfies` operator
      files: ['worker/**/*.ts'],
      rules: {
        'prettier/prettier': 'off',
      },
    },
  ],
};
