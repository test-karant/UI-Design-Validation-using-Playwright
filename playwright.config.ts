import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  retries: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'reports/playwright-html' }]],
  use: {
    baseURL: 'https://qapractical1.sitepreviews.dev/',
    headless: true,
    // 1440px width matches the standard Figma desktop canvas width used for the baseline exports.
    // Height is set tall enough to render the full page without clipping any section.
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    httpCredentials: {
      username: 'iamdev',
      password: 'letmein'
    },
    ignoreHTTPSErrors: true
  }
});
