import { RegistryData } from '../../types/home-assistant';
import type { CleanupResults, UnexpectedEntries } from '../../types/provisioning';

import { testAreas, testAutomations, testFloors, testScenes } from '../../fixtures/structure';
import { requestConfig } from '../ha-api';
import type { HomeAssistantWsClient } from '../ha-ws';

/**
 * Creates an empty cleanup result.
 *
 * @returns Empty collections for all supported registry types.
 */
function createEmptyCleanupResults(): CleanupResults {
  return {
    floors: [],
    areas: [],
    automations: [],
    scenes: [],
  };
}

/**
 * Finds registry entries that are not part of the test dataset.
 *
 * @param registries - Current Home Assistant registry collections.
 * @returns Unexpected entries grouped by registry type.
 */
function findUnexpectedEntries(registries: RegistryData): UnexpectedEntries {
  const expectedAreaIds = new Set(testAreas.map((area) => area.area_id));
  const expectedFloorIds = new Set(testFloors.map((floor) => floor.floor_id));
  const expectedAutomationIds = new Set(testAutomations.map((entity) => entity.entity_id));
  const expectedSceneIds = new Set(testScenes.map((entity) => entity.entity_id));

  return {
    areas: registries.areas.filter((area) => !expectedAreaIds.has(area.area_id)),
    floors: registries.floors.filter((floor) => !expectedFloorIds.has(floor.floor_id)),
    automations: registries.entities.filter(
      (entity) => entity.entity_id.startsWith('automation.') && !expectedAutomationIds.has(entity.entity_id)
    ),
    scenes: registries.entities.filter(
      (entity) => entity.entity_id.startsWith('scene.') && !expectedSceneIds.has(entity.entity_id)
    ),
  };
}

/**
 * Checks whether any unexpected registry entries were found.
 *
 * @param entries - Unexpected registry entries.
 * @returns `true` when all unexpected-entry collections are empty.
 */
function hasNoUnexpectedEntries(entries: UnexpectedEntries): boolean {
  return (
    entries.areas.length === 0 &&
    entries.floors.length === 0 &&
    entries.automations.length === 0 &&
    entries.scenes.length === 0
  );
}

/**
 * Displays unexpected registry entries before cleanup.
 *
 * @param entries - Unexpected registry entries.
 */
function displayUnexpectedEntries(entries: UnexpectedEntries): void {
  console.log('Unexpected registry entries:');

  console.log(
    JSON.stringify(
      {
        ...(entries.areas.length > 0 && {
          areas: entries.areas.map(({ area_id, name }) => ({ area_id, name })),
        }),
        ...(entries.floors.length > 0 && {
          floors: entries.floors.map(({ floor_id, name }) => ({ floor_id, name })),
        }),
        ...(entries.automations.length > 0 && {
          automations: entries.automations.map(({ entity_id, unique_id }) => ({
            entity_id,
            unique_id,
          })),
        }),
        ...(entries.scenes.length > 0 && {
          scenes: entries.scenes.map(({ entity_id, unique_id }) => ({
            entity_id,
            unique_id,
          })),
        }),
      },
      null,
      2
    )
  );
}

/**
 * Requires explicit confirmation before deleting unexpected entries.
 *
 * @throws {Error} If cleanup has not been confirmed.
 */
function confirmCleanup(): void {
  if (!process.argv.includes('--confirm-cleanup')) {
    throw new Error('Cleanup aborted. Review the entries above and rerun with --confirm-cleanup to delete them.');
  }
}

/**
 * Deletes unexpected automation and scene configurations.
 *
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @param entries - Unexpected automation and scene entries.
 * @param removed - Cleanup results to update.
 */
async function deleteEntityConfigs(
  haUrl: string,
  haToken: string,
  entries: UnexpectedEntries,
  removed: CleanupResults
): Promise<void> {
  for (const entity of entries.automations) {
    await requestConfig(haUrl, haToken, `config/automation/config/${encodeURIComponent(entity.unique_id)}`, 'DELETE');

    removed.automations.push(entity.entity_id);
  }

  for (const entity of entries.scenes) {
    await requestConfig(haUrl, haToken, `config/scene/config/${encodeURIComponent(entity.unique_id)}`, 'DELETE');

    removed.scenes.push(entity.entity_id);
  }
}

/**
 * Deletes unexpected area and floor registry entries.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param entries - Unexpected area and floor entries.
 * @param removed - Cleanup results to update.
 */
async function deleteRegistryEntries(
  client: HomeAssistantWsClient,
  entries: UnexpectedEntries,
  removed: CleanupResults
): Promise<void> {
  for (const area of entries.areas) {
    await client.call('config/area_registry/delete', {
      area_id: area.area_id,
    });

    removed.areas.push(area.area_id);
  }

  for (const floor of entries.floors) {
    await client.call('config/floor_registry/delete', {
      floor_id: floor.floor_id,
    });

    removed.floors.push(floor.floor_id);
  }
}

/**
 * Deletes all unexpected registry entries.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @param entries - Unexpected registry entries.
 * @returns The IDs of removed entries, grouped by registry type.
 */
async function deleteUnexpectedEntries(
  client: HomeAssistantWsClient,
  haUrl: string,
  haToken: string,
  entries: UnexpectedEntries
): Promise<CleanupResults> {
  const removed = createEmptyCleanupResults();

  await deleteEntityConfigs(haUrl, haToken, entries, removed);
  await deleteRegistryEntries(client, entries, removed);

  return removed;
}

/**
 * Removes registry entries that are not part of the test dataset.
 *
 * Unexpected entries are displayed before deletion. Deletion requires the
 * explicit --confirm-cleanup command-line argument.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @returns The IDs of removed entries, grouped by registry type.
 */
export async function removeUnexpectedEntries(
  client: HomeAssistantWsClient,
  haUrl: string,
  haToken: string
): Promise<CleanupResults> {
  const registries = await client.getRegistries();
  const unexpected = findUnexpectedEntries(registries);

  if (hasNoUnexpectedEntries(unexpected)) {
    console.log('No unexpected registry entries found.');
    return createEmptyCleanupResults();
  }

  displayUnexpectedEntries(unexpected);
  confirmCleanup();

  return deleteUnexpectedEntries(client, haUrl, haToken, unexpected);
}
