import type { EntityRegistryEntry } from '@digilive/home-assistant-frontend-types';

import type { ProvisioningChanges } from '../../types/provisioning';

import { testScenes } from '../../fixtures/structure';
import { requestConfig } from '../ha-api';
import type { HomeAssistantWsClient } from '../ha-ws';

import { getEntityUpdates } from './entities';

/**
 * Creates an empty provisioning result.
 *
 * @returns An empty set of provisioning changes.
 */
function createChanges(): ProvisioningChanges {
  return {
    created: [],
    updated: [],
    removed: [],
  };
}

/**
 * Resolves a readable name from an entity ID.
 *
 * @param entityId - The entity ID.
 * @returns The entity name.
 */
function getEntityName(entityId: string): string {
  return entityId
    .replace(/^scene\./, '')
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Creates or updates the configured test scenes.
 *
 * Scenes are created when they do not exist. Existing scenes have all
 * fixture-defined registry properties restored when they differ.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @returns The changes made to the scene registry.
 * @throws {Error} If a scene cannot be created, updated or verified.
 */
export async function provisionScenes(
  client: HomeAssistantWsClient,
  haUrl: string,
  haToken: string
): Promise<ProvisioningChanges> {
  const changes = createChanges();
  const registries = await client.getRegistries();

  for (const scene of testScenes) {
    const existing = registries.entities.find((entry) => entry.entity_id === scene.entity_id);

    const expected = {
      ...scene,
      name: scene.name ?? getEntityName(scene.entity_id),
    };

    if (existing) {
      if (existing.platform !== scene.platform || existing.unique_id !== scene.unique_id) {
        throw new Error(`Entity "${scene.entity_id}" exists with an unexpected registry identity.`);
      }

      const updates = getEntityUpdates(existing, expected);

      if (Object.keys(updates).length > 0) {
        await client.call('config/entity_registry/update', {
          entity_id: scene.entity_id,
          ...updates,
        });

        changes.updated.push(scene.entity_id);
      }

      continue;
    }

    await requestConfig(haUrl, haToken, 'config/scene/config', 'POST', {
      name: expected.name,
      entities: {},
    });

    let createdEntity: EntityRegistryEntry | undefined;

    for (let attempt = 0; attempt < 20; attempt++) {
      const updatedRegistries = await client.getRegistries();

      createdEntity = updatedRegistries.entities.find(
        (entry) =>
          entry.entity_id === scene.entity_id &&
          entry.platform === scene.platform &&
          entry.unique_id === scene.unique_id
      );

      if (createdEntity) {
        break;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    if (!createdEntity) {
      throw new Error(`Home Assistant did not create entity "${scene.entity_id}".`);
    }

    const updates = getEntityUpdates(createdEntity, expected);

    if (Object.keys(updates).length > 0) {
      await client.call('config/entity_registry/update', {
        entity_id: scene.entity_id,
        ...updates,
      });
    }

    changes.created.push(scene.entity_id);
  }

  return changes;
}
