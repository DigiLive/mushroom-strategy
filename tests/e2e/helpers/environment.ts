// Base URL of the target Home Assistant instance.
const HA_URL = process.env.HA_BASE_URL || 'http://localhost:8123';
// URL path of the Lovelace dashboard under test.
const DASHBOARD_PATH = process.env.HA_DASHBOARD_PATH || 'dashboard-mushroom';
// Long-lived access token used for WebSocket communication with Home Assistant.
const HA_TOKEN = process.env.HA_TOKEN || '';

/**
 * Validates required Home Assistant environment variables for E2E tests.
 *
 * @returns Normalized Home Assistant URL, access token, and target dashboard path.
 * @throws Error When a required environment variable is missing or blank.
 */
export function resolveTestEnv(): { haUrl: string; haToken: string; dashboardPath: string } {
  // Read Home Assistant connection values from environment variables.
  const haUrl = HA_URL.trim();
  const haToken = HA_TOKEN.trim();
  const dashboardPath = DASHBOARD_PATH.trim();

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
