module.exports = {
  preset: "jest-expo",
  // The first test in a file also pays for compiling it: two seconds on a laptop
  // with a cold cache, and past the default five on a busy CI runner.
  testTimeout: 15000,
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  // server/ is a separate package with its own Vitest suite — `pnpm api:test`.
  // .claude/worktrees/ holds full checkouts of this repo made for background
  // tasks; without excluding them jest runs every test twice, against a tree
  // that is deliberately at a different commit.
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/server/", "<rootDir>/.claude/"],
  collectCoverageFrom: [
    "lib/**/*.js",
    "hooks/**/*.js",
    "contexts/**/*.jsx",
    "components/**/*.jsx",
    "app/**/*.jsx",
  ],
};
