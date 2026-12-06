import { LovelaceConfig } from '@digilive/home-assistant-frontend-types';
import { Page } from '@playwright/test';

import { HomeAssistantWsClient } from '../helpers/ha-ws';

import type { RegistryContext } from './home-assistant';

/**
 * Parameters required to execute a single `custom:mushroom-strategy` option test case.
 *
 * @property page - Playwright page used to render the Home Assistant Lovelace dashboard.
 * @property wsClient - Connected Home Assistant WebSocket client.
 * @property registries - Loaded Home Assistant area, device, and entity registries.
 * @property optionCase - Strategy option test case definition to execute.
 * @property haUrl - Base URL of the Home Assistant instance.
 * @property dashboardPath - URL path of the Home Assistant Lovelace dashboard under test.
 */
export interface RunOptionCaseParams {
  page: Page;
  wsClient: HomeAssistantWsClient;
  registries: RegistryContext;
  optionCase: StrategyOptionCase;
  haUrl: string;
  dashboardPath: string;
}

/**
 * Callback executed to run custom assertions against a generated Lovelace dashboard configuration.
 *
 * @param config - The generated Lovelace dashboard configuration.
 * @param registries - The active Home Assistant registries for the test instance.
 * @returns A promise that resolves when asynchronous assertions finish, or void.
 */
export type AssertConfigCallback = (config: LovelaceConfig, registries: RegistryContext) => Promise<void> | void;

/**
 * Lovelace dashboard configuration that delegates view generation to `custom:mushroom-strategy`.
 *
 * @property strategy - Strategy block defining the custom strategy type and options.
 * @property strategy.type - Custom Lovelace strategy identifier.
 * @property strategy.options - Optional strategy configuration keys under test.
 */
export interface StrategyConfig {
  strategy: {
    type: 'custom:mushroom-strategy';
    options?: Record<string, unknown>;
  };
}

/**
 * Defines a single E2E test case for evaluating generated Lovelace dashboard configurations against specific
 * `mushroom-strategy` options.
 *
 * @property name - Human-readable name displayed in Playwright test reports.
 * @property viewPath - Target dashboard view path to evaluate (e.g. `'home'`, `'lights'`).
 * @property options - Strategy configuration options saved to the Home Assistant dashboard before generation.
 * @property snapshot - Optional snapshot identifier (without `.json` extension) asserted against `{testDir}/snapshots/{snapshot}.json`.
 * @property assertConfig - Optional custom assertion callback executed after snapshot verification.
 */
export interface StrategyOptionCase {
  name: string;
  viewPath: string;
  options: Record<string, unknown>;
  snapshot?: string;
  assertConfig?: AssertConfigCallback;
}
