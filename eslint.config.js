const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

const ban = (group, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
});

module.exports = defineConfig([
  globalIgnores(['dist/*', '.expo/*', 'node_modules/*', '.agents/*']),
  expoConfig,
  prettierConfig,
  {
    files: ['jest.setup.js'],
    languageOptions: { globals: { jest: 'readonly' } },
  },
  {
    files: ['src/features/*/domain/**/*.ts'],
    rules: ban(
      [
        'react',
        'react-native',
        'firebase/*',
        '@react-native-async-storage/*',
        'expo*',
        '**/data/**',
        '**/presentation/**',
        '@/core/firebase/*',
      ],
      'Domain code must not depend on frameworks or outer layers.',
    ),
  },
  {
    files: ['src/features/*/presentation/**/*.{ts,tsx}', 'src/app/**/*.tsx'],
    rules: ban(
      ['firebase/*', '@react-native-async-storage/*', '**/data/**', '@/core/firebase/*'],
      'Use the repositories from the composition root.',
    ),
  },
]);
