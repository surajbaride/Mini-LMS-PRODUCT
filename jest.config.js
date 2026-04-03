/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo/node",
  testMatch: ["**/__tests__/**/*.(test|spec).[jt]s?(x)", "**/*.(test|spec).[jt]s?(x)"],
  testPathIgnorePatterns: ["/node_modules/", "/android/", "/ios/"],
};
