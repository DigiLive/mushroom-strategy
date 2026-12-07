import type { CleanupResults } from '../../types/provisioning';

import { testAreas, testAutomations, testFloors, testScenes } from '../../fixtures/structure';
import { requestConfig } from '../ha-api';
import type { HomeAssistantWsClient } from '../ha-ws';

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
 * @throws {Error} If unexpected entries exist and cleanup has not been confirmed.
 */
export async function removeUnexpectedEntries(
  client: HomeAssistantWsClient,
  haUrl: string,
  haToken: string
): Promise<CleanupResults> {
  const registries = await client.getRegistries();

  const expectedAreaIds = new Set(testAreas.map((area) => area.area_id));
  const expectedFloorIds = new Set(testFloors.map((floor) => floor.floor_id));
  const expectedAutomationIds = new Set(testAutomations.map((entity) => entity.entity_id));
  const expectedSceneIds = new Set(testScenes.map((entity) => entity.entity_id));

  const unexpectedAreas = registries.areas.filter((area) => !expectedAreaIds.has(area.area_id));
  const unexpectedFloors = registries.floors.filter((floor) => !expectedFloorIds.has(floor.floor_id));

  const unexpectedAutomations = registries.entities.filter(
    (entity) => entity.entity_id.startsWith('automation.') && !expectedAutomationIds.has(entity.entity_id)
  );

  const unexpectedScenes = registries.entities.filter(
    (entity) => entity.entity_id.startsWith('scene.') && !expectedSceneIds.has(entity.entity_id)
  );

  const removed: CleanupResults = {
    floors: [],
    areas: [],
    automations: [],
    scenes: [],
  };

  if (
    unexpectedAreas.length === 0 &&
    unexpectedFloors.length === 0 &&
    unexpectedAutomations.length === 0 &&
    unexpectedScenes.length === 0
  ) {
    console.log('No unexpected registry entries found.');
    return removed;
  }

  console.log('Unexpected registry entries:');
  console.log(
    JSON.stringify(
      {
        ...(unexpectedAreas.length > 0 && {
          areas: unexpectedAreas.map(({ area_id, name }) => ({ area_id, name })),
        }),
        ...(unexpectedFloors.length > 0 && {
          floors: unexpectedFloors.map(({ floor_id, name }) => ({ floor_id, name })),
        }),
        ...(unexpectedAutomations.length > 0 && {
          automations: unexpectedAutomations.map(({ entity_id, unique_id }) => ({
            entity_id,
            unique_id,
          })),
        }),
        ...(unexpectedScenes.length > 0 && {
          scenes: unexpectedScenes.map(({ entity_id, unique_id }) => ({
            entity_id,
            unique_id,
          })),
        }),
      },
      null,
      2
    )
  );

  if (!process.argv.includes('--confirm-cleanup')) {
    throw new Error('Cleanup aborted. Review the entries above and rerun with --confirm-cleanup to delete them.');
  }

  for (const entity of unexpectedAutomations) {
    await requestConfig(haUrl, haToken, `config/automation/config/${encodeURIComponent(entity.unique_id)}`, 'DELETE');

    removed.automations.push(entity.entity_id);
  }

  for (const entity of unexpectedScenes) {
    await requestConfig(haUrl, haToken, `config/scene/config/${encodeURIComponent(entity.unique_id)}`, 'DELETE');

    removed.scenes.push(entity.entity_id);
  }

  for (const area of unexpectedAreas) {
    await client.call('config/area_registry/delete', {
      area_id: area.area_id,
    });

    removed.areas.push(area.area_id);
  }

  for (const floor of unexpectedFloors) {
    await client.call('config/floor_registry/delete', {
      floor_id: floor.floor_id,
    });

    removed.floors.push(floor.floor_id);
  }

  return removed;
}
