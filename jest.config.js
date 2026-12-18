const expoPreset = require('jest-expo/jest-preset');

// The date picker depends on ES-module-only color packages that Jest must compile.
const colorPackages = 'color|color-string|color-convert|color-name';

module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  modulePathIgnorePatterns: ['<rootDir>/.agents/'],
  transformIgnorePatterns: expoPreset.transformIgnorePatterns.map((pattern) =>
    pattern.replace('(?!', `(?!(?:.*/node_modules/)?(?:${colorPackages})/|`),
  ),
};
