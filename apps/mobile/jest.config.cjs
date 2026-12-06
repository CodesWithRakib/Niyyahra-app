const transformAllowlist =
  "((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?|@expo-google-fonts|react-navigation|@react-navigation|react-native-svg|@niyyahra)";

module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/test/**/*.test.tsx", "<rootDir>/src/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/test/jest-setup.ts"],
  moduleNameMapper: {
    "^lucide-react-native$":
      "<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js",
  },
  transformIgnorePatterns: [
    `node_modules/(?!(\\.pnpm/${transformAllowlist}|${transformAllowlist}))`,
  ],
};
