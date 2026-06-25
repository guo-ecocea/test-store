module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: ['assets/**/*.js'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary'],
};
