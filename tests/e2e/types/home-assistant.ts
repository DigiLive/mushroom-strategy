import {
  AreaRegistryEntry,
  DeviceRegistryEntry,
  EntityRegistryEntry,
  FloorRegistryEntry,
  LovelaceDashboardStrategyConfig,
} from '@digilive/home-assistant-frontend-types';
import { Lovelace } from '@digilive/lovelace-mushroom-types';

import { HomeAssistantWsClient } from '../helpers/ha-ws';

/**
 * Minimal structural typing for Home Assistant's `ha-panel-lovelace` DOM element.
 *
 * @property lovelace - Optional Lovelace controller state attached to the panel element.
 * @property lovelace.rawConfig - Optional partial dashboard strategy configuration override.
 */
export interface LovelacePanelElement extends HTMLElement {
  lovelace?: Omit<Lovelace, 'rawConfig'> & {
    rawConfig?: Partial<LovelaceDashboardStrategyConfig>;
  };
}

/**
 * Home Assistant registry data used by the E2E tests.
 *
 * @property floors - Registered floors.
 * @property areas - Registered areas.
 * @property devices - Registered devices.
 * @property entities - Registered entities.
 */
export interface RegistryContext {
  floors: FloorRegistryEntry[];
  areas: AreaRegistryEntry[];
  devices: DeviceRegistryEntry[];
  entities: EntityRegistryEntry[];
}

/**
 * Registry collections returned by the Home Assistant WebSocket client.
 */
export type RegistryData = Awaited<ReturnType<HomeAssistantWsClient['getRegistries']>>;
