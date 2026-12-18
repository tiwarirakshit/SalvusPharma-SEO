module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'test',
  testRegex: '.*\\.e2e-spec\\.ts$',
  transform: { '^.+\\.ts$': ['ts-jest', { diagnostics: false }] },
  testEnvironment: 'node',
  moduleNameMapper: { '^marked$': require('path').join(require.resolve('marked').split('node_modules/marked')[0], 'node_modules/marked/lib/marked.umd.js') },
  testTimeout: 30000,
};
