import { expect, test } from '@playwright/test';

import type { RegistryContext } from '../types/home-assistant';
import type { RunOptionCaseParams } from '../types/test-cases';

import { OPTION_CASES } from '../cases/option.cases';
import { normalizeDashboardConfig } from '../helpers/dashboard-normalization';
import { resolveTestEnv } from '../helpers/environment';
import { getGeneratedDashboardConfig } from '../helpers/generated-dashboard';
import { HomeAssistantWsClient } from '../helpers/ha-ws';
import { installJsonValueRestoration } from '../helpers/special-value-serialization';

/**
 * Returns the initialized Home Assistant WebSocket client and registry data.
 *
 * @param wsClient - Active WebSocket client created in `beforeAll`.
 * @param registries - Loaded Home Assistant registry collections from `beforeAll`.
 * @returns Initialized client and registry context for test execution.
 * @throws {Error} When `beforeAll` did not complete initialization.
 */
function getInitializedContext(
  wsClient: HomeAssistantWsClient | null,
  registries: RegistryContext | null
): { wsClient: HomeAssistantWsClient; registries: RegistryContext } {
  // Ensure Home Assistant setup finished before running strategy option assertions.
  if (!wsClient || !registries) {
    throw new Error('Test setup did not initialize HomeAssistantWsClient or registries');
  }

  return { wsClient, registries };
}

/**
 * Saves the strategy options for a test case, loads the generated dashboard in the browser, and runs snapshot and
 * custom assertions.
 *
 * @param parameters - Single parameter object containing execution context and test case data.
 * @returns Promise that resolves when assertions for the test case finish.
 */
async function runOptionCase(parameters: RunOptionCaseParams): Promise<void> {
  const { page, wsClient, registries, optionCase, haUrl, dashboardPath } = parameters;

  await wsClient.saveStrategyOptions(dashboardPath, optionCase.options);
  await installJsonValueRestoration(page);

  const config = await getGeneratedDashboardConfig(page, haUrl, dashboardPath);

  expect(config.views.length).toBeGreaterThan(0);

  if (optionCase.snapshot) {
    const snapshotConfig = normalizeDashboardConfig(config);
    // await page.pause();
    expect(JSON.stringify(snapshotConfig, null, 2)).toMatchSnapshot(`${optionCase.snapshot}.json`);
  }

  await optionCase.assertConfig?.(config, registries);
}

test.describe.configure({ mode: 'serial' });

test.describe('mushroom-strategy options', () => {
  let env: { haUrl: string; haToken: string; dashboardPath: string } | null = null;
  let wsClient: HomeAssistantWsClient | null = null;
  let originalConfig: unknown = null;
  let registries: RegistryContext | null = null;

  /**
   * Connects to Home Assistant over WebSocket, backs up the existing dashboard  configuration, and loads the registries
   * before running tests.
   *
   * @returns Promise that resolves when setup and registry loading complete.
   */
  test.beforeAll(async () => {
    // Ensure Home Assistant URL, token, and dashboard path are configured before connecting.
    const resolvedEnv = resolveTestEnv();
    env = resolvedEnv;
    wsClient = new HomeAssistantWsClient(resolvedEnv.haUrl, resolvedEnv.haToken);

    const [config, loadedRegistries] = await Promise.all([
      wsClient.getDashboardConfig(resolvedEnv.dashboardPath),
      wsClient.getRegistries(),
    ]);

    if (config === null || config === undefined) {
      throw new Error(`Could not retrieve original dashboard configuration: ${resolvedEnv.dashboardPath}`);
    }

    originalConfig = config;
    registries = loadedRegistries;
  });

  /**
   * Restores the backed-up dashboard configuration and closes the WebSocket client.
   *
   * @returns Promise that resolves when cleanup finishes.
   */
  test.afterAll(async () => {
    if (!wsClient || !env) {
      return;
    }

    try {
      if (originalConfig !== null && originalConfig !== undefined) {
        // Restore the original Home Assistant dashboard configuration before closing the socket.
        await wsClient.saveDashboardConfig(env.dashboardPath, originalConfig);
      }
    } finally {
      wsClient.close();
      wsClient = null;
      registries = null;
      originalConfig = null;
      env = null;
    }
  });

  for (const optionCase of OPTION_CASES) {
    test(optionCase.name, async ({ page }) => {
      if (!env) {
        throw new Error('Test setup did not resolve Home Assistant environment configuration');
      }

      // Resolve the Home Assistant client and registries once per test case.
      const context = getInitializedContext(wsClient, registries);

      await runOptionCase({
        page,
        wsClient: context.wsClient,
        registries: context.registries,
        optionCase,
        haUrl: env.haUrl,
        dashboardPath: env.dashboardPath,
      });
    });
  }
});
