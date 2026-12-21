import type { HomeAssistantWsClient } from '../helpers/ha-ws';
import { RegistryData } from './home-assistant';

/**
 * Provisioning operation details.
 *
 * @property {string[]} created - IDs of entries created.
 * @property {string[]} updated - IDs of entries updated.
 * @property {string[]} removed - IDs of entries removed.
 */
export interface ProvisioningChanges {
  created: string[];
  updated: string[];
  removed: string[];
}

/**
 * Provisioning results grouped by registry type.
 *
 * @property {ProvisioningChanges} floors - Floor registry changes.
 * @property {ProvisioningChanges} areas - Area registry changes.
 * @property {ProvisioningChanges} automations - Automation registry changes.
 * @property {ProvisioningChanges} scenes - Scene registry changes.
 */
export interface ProvisioningResults {
  floors: ProvisioningChanges;
  areas: ProvisioningChanges;
  automations: ProvisioningChanges;
  scenes: ProvisioningChanges;
}

/**
 * Cleanup results grouped by registry type.
 *
 * @property {string[]} floors - Removed floors.
 * @property {string[]} areas - Removed areas.
 * @property {string[]} automations - Removed automations.
 * @property {string[]} scenes - Removed scenes.
 */
export interface CleanupResults {
  floors: string[];
  areas: string[];
  automations: string[];
  scenes: string[];
}

/**
 * Registry entries that are not part of the test dataset.
 */
export interface UnexpectedEntries {
  areas: RegistryData['areas'];
  floors: RegistryData['floors'];
  automations: RegistryData['entities'];
  scenes: RegistryData['entities'];
}
