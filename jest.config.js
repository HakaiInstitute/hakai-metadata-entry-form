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
    // react-leaflet-draw's CJS entry bundles its own @react-leaflet/core, so
    // EditControl reads a different React context than MapContainer provides.
    // Webpack uses the ESM build via "module"; point jest at it too.
    "^react-leaflet-draw$":
      "<rootDir>/node_modules/react-leaflet-draw/dist/esm/index.js",
  },
  // react-leaflet v4 and @react-leaflet/core ship ESM only, so they have to go
  // through babel rather than being skipped like the rest of node_modules
  transformIgnorePatterns: [
    "[/\\\\]node_modules[/\\\\](?!(react-leaflet|@react-leaflet|react-leaflet-draw)[/\\\\]).+\\.(js|mjs|jsx|ts|tsx)$",
  ],
};
