/** @type {import('jest').Config} */
export default {
  preset: "ts-jest/presets/default-esm",

  testEnvironment: "jsdom",

  extensionsToTreatAsEsm: [".ts", ".tsx"],

  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: "tsconfig.test.json",
      },
    ],
  },

  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },

  setupFilesAfterEnv: ["<rootDir>/src/tests/setup.ts"],

  testMatch: ["**/?(*.)+(spec|test).[jt]s?(x)"],
};
