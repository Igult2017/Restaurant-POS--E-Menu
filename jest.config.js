module.exports = {
  projects: [
    {
      name: 'client',
      displayName: 'client',
      testMatch: ['<rootDir>/client/**/*.{spec,test}.{ts,tsx}'],
      transform: {
        '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: 'client/tsconfig.json' }],
      },
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/client/src/',
      },
      setupFilesAfterEnv: ['<rootDir>/client/jest.setup.ts'],
    },
    {
      name: 'server',
      displayName: 'server',
      testMatch: ['<rootDir>/server/**/*.spec.ts'],
      transform: {
        '^.+\\.ts$': 'ts-jest',
      },
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/server/src/',
      },
    },
  ],
};
