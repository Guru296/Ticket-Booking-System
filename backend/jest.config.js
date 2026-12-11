const { createDefaultPreset } = require("ts-jest");

const tsJestTransformCfg = createDefaultPreset({
  tsconfig: {
    types: ["node", "jest"],
  },
}).transform;

/** @type {import("jest").Config} **/
module.exports = {
  testEnvironment: "node",
  coverageProvider: "v8",
  coveragePathIgnorePatterns: ["/node_modules/", "/src/generated/"],
  transform: {
    ...tsJestTransformCfg,
  },
};
