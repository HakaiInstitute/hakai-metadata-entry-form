module.exports = {
  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/index.js",
    "!src/setupTests.js",
    "!src/serviceWorker.js",
    "!**/node_modules/**",
  ],
  testRegex: "(/__tests__/.*|\\.(test|spec))\\.(js|jsx)$",
  moduleFileExtensions: ["js", "json", "jsx"],
  setupFilesAfterEnv: ["<rootDir>src/setupTests.js"],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 90,
      lines: 95,
      statements: 90,
    },
  },
  moduleNameMapper: {
    "^axios$": "axios/dist/node/axios.cjs",
    // jest 27 (pinned by react-scripts 5) ignores package "exports" maps, so
    // citation-js' wikidata plugin can't resolve this subpath on its own
    "^@larsgw/wikibase-sdk/commonjs/wikidata.org$":
      "<rootDir>/node_modules/@larsgw/wikibase-sdk/dist/wikidata-sdk.cjs",
  },
};
