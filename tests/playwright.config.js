// @ts-check
const path = require('node:path');
const { defineConfig, devices } = require('@playwright/test');

// Tests the files in this repository by default. Set BASE_URL to test the live site instead.
const live = process.env.BASE_URL;

module.exports = defineConfig({
  testDir: __dirname,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: live || 'http://localhost:4174', trace: 'on-first-retry' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } }
  ],
  webServer: live ? undefined : {
    command: 'python3 -m http.server 4174',
    cwd: path.resolve(__dirname, '..'),
    url: 'http://localhost:4174',
    reuseExistingServer: !process.env.CI
  }
});
