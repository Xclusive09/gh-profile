import { defineConfig } from '@playwright/test';

const APP = 'http://127.0.0.1:4310';
const FAKE_GITHUB = 'http://127.0.0.1:4311';

/** Runs the production build against a fake GitHub API. */
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: APP, channel: 'chrome', trace: 'retain-on-failure' },
  webServer: [
    { command: 'node e2e/fake-github.mjs 4311', url: `${FAKE_GITHUB}/health` },
    {
      command: 'next start -p 4310 -H 127.0.0.1',
      url: APP,
      env: { GITHUB_API_URL: FAKE_GITHUB, GITHUB_TOKEN: '' },
    },
  ],
});
