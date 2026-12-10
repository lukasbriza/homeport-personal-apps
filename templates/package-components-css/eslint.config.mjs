import react from '@lukasbriza/eslint-config/react'

/** @type {import('eslint').Linter.Config[]} */
export default [
  ...react,
  { files: ['**/*.{ts,tsx,cts,mts}'], languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } } },
  { rules: { 'react/jsx-props-no-spreading': 'off' } },
  {
    files: ['src/**/*.spec.{ts,tsx}', 'vitest.setup.ts'],
    rules: { 'import/no-extraneous-dependencies': ['error', { devDependencies: true }] },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@mui/*', '@emotion/*'],
              message: 'Components are styled by CSS modules, so they can render on the server.',
            },
          ],
        },
      ],
    },
  },
]
