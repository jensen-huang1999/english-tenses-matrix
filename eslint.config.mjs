import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';

/** @type {import('eslint').Linter.Config[]} */
export default [
  { files: ['**/*.{js,mjs,cjs,ts,jsx,tsx}'] },
  {
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  pluginJs.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  pluginReact.configs.flat.recommended,
  {
    name: 'my-own-project-name',
    rules: {
      'no-extra-boolean-cast': 'off',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'error',        // Ban explicit `any`
      '@typescript-eslint/no-unsafe-argument': 'error',     // Prevent passing `any` to functions
      '@typescript-eslint/no-unsafe-assignment': 'error',   // Prevent assigning `any` to variables
      '@typescript-eslint/no-unsafe-member-access': 'error',// Prevent accessing members of `any`
      '@typescript-eslint/no-unsafe-return': 'error',       // Prevent returning `any` from functions
      // Каждое свойство JSX начинается с новой строки
      "react/jsx-first-prop-new-line": ["error", "always"],
      // Максимум 1 свойство на строку
      "react/jsx-max-props-per-line": ["error", {
        "maximum": 1,
        "when": "always"
      }],
      // Закрывающая скобка выравнивается с открывающим тегом
      "react/jsx-closing-bracket-location": ["error", "tag-aligned"],
      // Отступ для свойств (опционально, настройте под ваш стиль)
      "react/jsx-indent-props": ["error", 2],
      '@typescript-eslint/no-unnecessary-type-arguments': 'off',
      '@typescript-eslint/no-invalid-void-type': 'off',
    }
  }
];
