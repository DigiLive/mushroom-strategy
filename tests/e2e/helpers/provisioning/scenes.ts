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
 * Builds the expected registry properties for a test scene.
 *
 * @param scene - Scene fixture to use as the source of truth.
 * @returns Expected scene registry properties.
 */
function getExpectedScene(scene: (typeof testScenes)[number]): (typeof testScenes)[number] & { name: string } {
  return {
    ...scene,
    name: scene.name ?? getEntityName(scene.entity_id),
  };
}

/**
 * Waits for Home Assistant to register a newly created scene.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param scene - Expected scene registry entry.
 * @returns The newly created registry entry.
 * @throws {Error} If Home Assistant does not register the scene after the retries.
 */
async function waitForCreatedScene(
  client: HomeAssistantWsClient,
  scene: (typeof testScenes)[number]
): Promise<EntityRegistryEntry> {
  // Allow Home Assistant time to create and register the scene after the API request.
  for (let attempt = 0; attempt < 20; attempt++) {
    const registries = await client.getRegistries();

    const createdEntity = registries.entities.find(
      (entry) =>
        entry.entity_id === scene.entity_id && entry.platform === scene.platform && entry.unique_id === scene.unique_id
    );

    if (createdEntity) {
      return createdEntity;
    }

    // Retry after a short delay because registry updates are not necessarily immediate.
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Home Assistant did not create entity "${scene.entity_id}".`);
}

/**
 * Applies fixture-defined registry properties to an entity.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param entity - Existing scene registry entry.
 * @param expected - Expected scene registry properties.
 * @returns Whether any registry properties were updated.
 */
async function updateScene(
  client: HomeAssistantWsClient,
  entity: EntityRegistryEntry,
  expected: (typeof testScenes)[number] & { name: string }
): Promise<boolean> {
  // Calculate only the properties that differ from the fixture.
  const updates = getEntityUpdates(entity, expected);

  if (Object.keys(updates).length === 0) {
    return false;
  }

  // Restore the fixture-defined properties in the Home Assistant registry.
  await client.call('config/entity_registry/update', {
    entity_id: entity.entity_id,
    ...updates,
  });

  return true;
}

/**
 * Creates a scene in Home Assistant.
 *
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @param scene - Expected scene properties.
 */
async function createScene(
  haUrl: string,
  haToken: string,
  scene: (typeof testScenes)[number] & { name: string }
): Promise<void> {
  // Create the scene with its expected name and an initially empty entity configuration.
  await requestConfig(haUrl, haToken, `config/scene/config/${encodeURIComponent(scene.unique_id)}`, 'POST', {
    name: scene.name,
    entities: {},
  });
}

/**
 * Creates or updates the configured test scenes.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @param scene - Scene fixture to provision.
 * @returns Whether the scene was created or updated.
 */
async function provisionScene(
  client: HomeAssistantWsClient,
  haUrl: string,
  haToken: string,
  scene: (typeof testScenes)[number]
): Promise<'created' | 'updated' | 'unchanged'> {
  const expected = getExpectedScene(scene);
  const registries = await client.getRegistries();
  const existing = registries.entities.find((entry) => entry.entity_id === scene.entity_id);

  if (existing) {
    // Refuse to modify an entity that happens to share the fixture's entity ID but has a different identity.
    if (existing.platform !== scene.platform || existing.unique_id !== scene.unique_id) {
      throw new Error(`Entity "${scene.entity_id}" exists with an unexpected registry identity.`);
    }

    return (await updateScene(client, existing, expected)) ? 'updated' : 'unchanged';
  }

  await createScene(haUrl, haToken, expected);

  // Wait for the newly created scene to appear in the registry before applying its remaining properties.
  const createdEntity = await waitForCreatedScene(client, scene);

  await updateScene(client, createdEntity, expected);

  return 'created';
}

/**
 * Creates or updates the configured test scenes.
 *
 * Scenes are created when they do not exist. Existing scenes have all fixture-defined registry properties restored when
 * they differ.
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

  for (const scene of testScenes) {
    const result = await provisionScene(client, haUrl, haToken, scene);

    if (result === 'created') {
      changes.created.push(scene.entity_id);
    } else if (result === 'updated') {
      changes.updated.push(scene.entity_id);
    }
  }

  return changes;
}
