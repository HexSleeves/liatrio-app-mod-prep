/** @type {import('jest').Config} */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': [
      'ts-jest',
      {
        diagnostics: {
          ignoreCodes: [151002]
        },
        tsconfig: {
          module: 'commonjs',
          moduleResolution: 'node',
          target: 'es2022',
          esModuleInterop: true,
          ignoreDeprecations: '6.0'
        }
      }
    ]
  },
  testEnvironment: 'node',
  // e2e suites share one Postgres database; run serially so beforeEach truncates
  // don't race with another suite's seeded rows.
  maxWorkers: 1,
  moduleNameMapper: {
    '^@repo/shared(/.*)?$': '<rootDir>/../../packages/shared/src/index.ts',
    '^(\\.{1,2}/.*)\\.js$': '$1'
  },
  transformIgnorePatterns: ['/node_modules/(?!.*@repo)']
};
