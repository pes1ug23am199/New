/* Jest projects for unit and integration suites */
module.exports = {
  projects: [
    {
      displayName: 'unit',
      testEnvironment: 'node',
      transform: {},
      testMatch: ['<rootDir>/tests/unit/**/*.test.js'],
      collectCoverageFrom: ['<rootDir>/src/**/*.js','!<rootDir>/src/**/models/*.js','!<rootDir>/src/**/config/*.js'],
      coverageThreshold: { global: { lines: 75 } }
    },
    {
      displayName: 'integration',
      testEnvironment: 'node',
      transform: {},
      testMatch: ['<rootDir>/tests/integration/**/*.test.js'],
      collectCoverageFrom: ['<rootDir>/src/**/*.js','!<rootDir>/src/**/models/*.js','!<rootDir>/src/**/config/*.js'],
      coverageThreshold: { global: { lines: 75 } }
    }
  ]
}
