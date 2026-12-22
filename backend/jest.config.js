module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testRegex: '(src|test)/.*spec\\.ts$',
  setupFiles: ['<rootDir>/test/env.ts'],
  globalSetup: '<rootDir>/test/global-setup.ts',
};
