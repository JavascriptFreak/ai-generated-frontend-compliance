/// <reference types="node" />

// import { defineConfig, devices } from '@playwright/test';

// export default defineConfig({
//   testDir: './tests',

//   projects: [
//     {
//       name: 'chromium',
//       use: { ...devices['Desktop Chrome'] },
//     },
//   ],

//   webServer: {
//     command: 'npm run dev -- --host 127.0.0.1',
//     url: 'http://127.0.0.1:5173',
//     reuseExistingServer: !process.env.CI,
//     timeout: 30_000,
//   },

// import { defineConfig, devices } from '@playwright/test';

// export default defineConfig({
//   testDir: './tests',

//   fullyParallel: true,
//   reporter: [
//     ['list'],
//     ['json', { outputFile: 'test-results/results.json' }],
//     ['html', { outputFolder: 'playwright-report', open: 'never' }],
//   ],

//   outputDir: 'test-results/artifacts',

//   use: {
//     ...devices['Desktop Chrome'],
//     baseURL: 'http://127.0.0.1:5173',
//     trace: 'retain-on-failure',
//     screenshot: 'only-on-failure',
//   },

//   projects: [
//     {
//       name: 'chromium',
//       use: { ...devices['Desktop Chrome'] },
//     },
//   ],

//   webServer: {
//     command: 'npm run dev -- --host 127.0.0.1',
//     url: 'http://127.0.0.1:5173',
//     reuseExistingServer: !process.env.CI,
//     timeout: 30_000,
//   },
// });

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/pilot',

  fullyParallel: false,
  retries: 0,
  // reporter: [
  //   ['list'],
  //   ['json', { outputFile: 'test-results/results.json' }],
  //   ['html', {
  //     outputFolder: 'test-results/playwright-report',
  //     open: 'never',
  //   }],
  // ],
  // reporter: [
  //   ['list'],
  //   ['json', { outputFile: 'test-results/results.json' }],
  //   [
  //     'html',
  //     {
  //       outputFolder: 'test-results/playwright-report',
  //       open: 'never',
  //     },
  //   ],
  //   ['./scripts/pilot-results-reporter.ts'],
  // ],
  
// reporter: [
//   ['list'],
//   ['json', { outputFile: 'test-results/results.json' }],
//   ['html', { outputFolder: 'playwright-report', open: 'never' }],
//   ['./scripts/pilot-results-reporter.ts'],
// ],
reporter: [
  ['list'],
  ['json', { outputFile: 'test-results/results.json' }],
  ['html', { outputFolder: 'playwright-report', open: 'never' }],
],
  outputDir: 'test-results/artifacts',

  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
