const baseConfig = require('../../jest.config');

module.exports = {
  ...baseConfig,
  displayName: 'cli',
  rootDir: '.',
  // type-check.test.ts builds a new TypeScript program, Stripe types included, for every test.
  // Left alone, Node collects that garbage late and the jest processes together pass the 2 GB
  // of the CI container, which kills a worker. Two limits keep them under it:
  // - the `test` script starts jest with --max-old-space-size, which the workers inherit;
  // - a worker that has grown past this size is replaced before it takes the next test file.
  workerIdleMemoryLimit: '400MB',
  moduleNameMapper: {
    '^@pricectl/core$': '<rootDir>/../core/src',
    '^@pricectl/constructs$': '<rootDir>/../constructs/src',
  },
  transform: {
    ...baseConfig.transform,
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.test.json' }],
    // chalk 6 ships ES modules only, and jest cannot require() those.
    '/node_modules/chalk/.+\\.js$': [
      'ts-jest',
      { tsconfig: { allowJs: true, module: 'commonjs', target: 'ES2022' }, diagnostics: false },
    ],
  },
  transformIgnorePatterns: ['/node_modules/(?!(?:\\.pnpm/chalk@6[^/]*/node_modules/)?chalk/)'],
  testPathIgnorePatterns: ['/__tests__/helpers/', '/__tests__/fixtures/'],
};
