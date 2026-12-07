import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import dotenv from 'dotenv';

/**
 * Loads the E2E environment variables from `.env.test`.
 *
 * @throws {Error} If `.env.test` is missing outside a CI environment.
 */
export function loadTestEnv(): void {
  const envPath = resolve(__dirname, '../../../.env.test');

  if (!process.env.CI && !existsSync(envPath)) {
    throw new Error(`Missing required .env.test file at ${envPath}`);
  }

  dotenv.config({ path: envPath });
}

/**
 * Resolves the Home Assistant test environment configuration.
 *
 * @returns The Home Assistant URL, access token, and dashboard path.
 * @throws {Error} If a required environment variable is missing.
 */
export function resolveTestEnv(): {
  haUrl: string;
  haToken: string;
  dashboardPath: string;
} {
  const haUrl = (process.env.HA_BASE_URL || 'http://localhost:8123').trim();
  const haToken = (process.env.HA_TOKEN || '').trim();
  const dashboardPath = (process.env.HA_DASHBOARD_PATH || 'dashboard-mushroom').trim();

  if (!haUrl) {
    throw new Error('HA_BASE_URL environment variable is required for strategy-options E2E tests');
  }

  if (!haToken) {
    throw new Error('HA_TOKEN environment variable is required for strategy-options E2E tests');
  }

  if (!dashboardPath) {
    throw new Error('HA_DASHBOARD_PATH environment variable is required for strategy-options E2E tests');
  }

  return { haUrl, haToken, dashboardPath };
}
