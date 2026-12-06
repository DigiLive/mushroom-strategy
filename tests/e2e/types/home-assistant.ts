import {
  AreaRegistryEntry,
  DeviceRegistryEntry,
  EntityRegistryEntry,
  LovelaceDashboardStrategyConfig,
} from '@digilive/home-assistant-frontend-types';
import { Lovelace } from '@digilive/lovelace-mushroom-types';

/**
 * Minimal structural typing for Home Assistant's `ha-panel-lovelace` DOM element.
 *
 * @property lovelace - Lovelace controller state attached to the panel element.
 * @property lovelace.rawConfig - Raw, unexpanded dashboard configuration containing the strategy definition.
 * @property lovelace.rawConfig.strategy - Dashboard strategy configuration block.
 * @property lovelace.rawConfig.strategy.type - Registered strategy type identifier (e.g., `'custom:mushroom-strategy'`).
 * @property lovelace.config - Expanded and normalized Lovelace configuration produced by the strategy.
 */
export interface LovelacePanelElement extends HTMLElement {
  lovelace?: Omit<Lovelace, 'rawConfig'> & {
    rawConfig?: Partial<LovelaceDashboardStrategyConfig>;
  };
}

/**
 * Live Home Assistant registry collections available during option assertions.
 *
 * @property {AreaRegistryEntry[]} areas Registered Home Assistant areas.
 * @property {DeviceRegistryEntry[]} devices Registered Home Assistant devices.
 * @property {EntityRegistryEntry[]} entities Registered Home Assistant entities.
 */
export interface RegistryContext {
  areas: AreaRegistryEntry[];
  devices: DeviceRegistryEntry[];
  entities: EntityRegistryEntry[];
}

/**
 * Raw message envelope received from the Home Assistant WebSocket API.
 *
 * @property {number} [id] Correlation identifier matching a sent command frame.
 * @property {string} type Message type (such as `auth_required`, `auth_ok`, `auth_invalid`, or `result`).
 * @property {boolean} [success] Indicates whether a `result` command succeeded.
 * @property {unknown} [result] Result payload returned when `success` is true.
 * @property {object} [error] Error details returned when `success` is false.
 * @property {string} [error.message] Error message returned by Home Assistant.
 * @property {string} [message] Human-readable status or error message on authentication frames.
 */
export interface HaWsMessage {
  id?: number;
  type: string;
  success?: boolean;
  result?: unknown;
  error?: { message?: string };
  message?: string;
}

/**
 * Resolve and reject handlers for a pending WebSocket command response.
 *
 * @property {(value: unknown) => void} resolve Resolves the command promise with the command `result` value.
 * @property {(err: Error) => void} reject Rejects the command promise on error or socket close.
 */
export interface PendingCommand {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
}
