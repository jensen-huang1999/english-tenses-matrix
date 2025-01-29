module.exports = {
  env: {
    browser: true,
    es2021: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'airbnb',
    'airbnb/hooks',
  ],
  overrides: [
    {
      env: { node: true },
      files: [
        '.eslintrc.{js,cjs}',
      ],
      parserOptions: { sourceType: 'script' },
    },
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  plugins: [
    '@typescript-eslint',
    'react',
    'modules-newlines',
  ],
  rules: {
    indent: [
      'error',
      2,
    ],
    'linebreak-style': [
      'error',
      'unix',
    ],
    quotes: [
      'error',
      'single',
    ],
    semi: [
      'error',
      'always',
    ],
    'import/prefer-default-export': 'off',
    'react/jsx-filename-extension': 'off',
    'import/extensions': 'off',
    'import/no-unresolved': 'off',
    'react/jsx-first-prop-new-line': [2, 'always'],
    'object-curly-newline': ['error', { multiline: true }],
    'object-curly-spacing': ['error', 'always'],
    'import/no-relative-packages': 'off',
    'import/no-extraneous-dependencies': 'off',
    'react/jsx-curly-brace-presence': [2, 'always'],
    'modules-newlines/import-declaration-newline': ['error', 'always'],
    'modules-newlines/export-declaration-newline': ['error', 'always'],
    'no-underscore-dangle': 'off',
    'react/function-component-definition': 'off',
    'react/destructuring-assignment': ['error', 'never'],
    'react/prop-types': 'off',
    'no-extra-boolean-cast': 'off',
  },
};
