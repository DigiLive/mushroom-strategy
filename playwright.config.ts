import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

/* global __dirname */

const envPath = resolve(__dirname, '.env.test');

if (!process.env.CI && !existsSync(envPath)) {
  throw new Error(`Missing required .env.test file at ${envPath}`);
}

dotenv.config({ path: envPath });

export default defineConfig({
  testDir: './tests/e2e',
  snapshotPathTemplate: '{testDir}/snapshots/{arg}.json',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.HA_BASE_URL ?? 'http://localhost:8123',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts$/,
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: resolve(__dirname, 'tests/e2e/.auth/user.json'),
      },
      dependencies: ['setup'],
    },
  ],
});
