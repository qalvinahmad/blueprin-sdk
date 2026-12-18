import tseslint from '@typescript-eslint/eslint-plugin';
import parser from '@typescript-eslint/parser';

export default [
  {
    ignores: [
      'node_modules/**',
      'lib/**/*.js',
      'lib/**/*.mjs',
      'lib/**/*.d.ts',
      'coverage/**',
      'dist/**',
    ],
  },
  {
    linterOptions: {
      // Fail loudly when an inline `eslint-disable` no longer suppresses anything.
      reportUnusedDisableDirectives: 'error',
    },
  },
  {
    files: ['lib/src/**/*.{ts,tsx}', 'test/**/*.{ts,tsx}'],
    languageOptions: {
      parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
    },
    rules: {
      'no-console': 'warn',
      // `(...args: any[]) => R` is the only way to describe "any callable" that
      // still accepts callbacks with narrower parameter types (unknown[] would
      // reject them under strictFunctionTypes), so rest args are exempt.
      '@typescript-eslint/no-explicit-any': ['warn', { ignoreRestArgs: true }],
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // The Logger is the SDK's console sink; writing to the console is its job.
    files: ['lib/src/core/logger.ts'],
    rules: {
      'no-console': 'off',
    },
  },
];
