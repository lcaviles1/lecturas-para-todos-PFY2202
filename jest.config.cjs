module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['<rootDir>/tests/**/*.test.jsx','<rootDir>/tests/**/*.test.js'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx'],
  coverageDirectory: 'coverage/unit',
  coverageReporters: ['text','json-summary','lcov'],
  coverageThreshold: { global: { statements: 71, lines: 71, functions: 71, branches: 71 } },
};
