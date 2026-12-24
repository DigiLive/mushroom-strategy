import type { EntityRegistryEntry } from '@digilive/home-assistant-frontend-types';

import type { ProvisioningChanges } from '../../types/provisioning';

import { testAutomations } from '../../fixtures/structure';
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
    .replace(/^automation\./, '')
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Builds the expected registry properties for a test automation.
 *
 * @param automation - Automation fixture to use as the source of truth.
 * @returns Expected automation registry properties.
 */
function getExpectedAutomation(
  automation: (typeof testAutomations)[number]
): (typeof testAutomations)[number] & { name: string } {
  return {
    ...automation,
    name: automation.name ?? getEntityName(automation.entity_id),
  };
}

/**
 * Creates an automation in Home Assistant.
 *
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @param automation - Expected automation properties.
 */
async function createAutomation(
  haUrl: string,
  haToken: string,
  automation: (typeof testAutomations)[number] & { name: string }
): Promise<void> {
  // Create the automation using its unique ID in the configuration endpoint.
  await requestConfig(haUrl, haToken, `config/automation/config/${encodeURIComponent(automation.unique_id)}`, 'POST', {
    alias: automation.name,
    description: '',
    trigger: [],
    condition: [],
    action: [],
    mode: 'single',
  });
}

/**
 * Waits for Home Assistant to register a newly created automation.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param automation - Expected automation registry entry.
 * @returns The newly created registry entry.
 * @throws {Error} If Home Assistant does not register the automation after the retries.
 */
async function waitForCreatedAutomation(
  client: HomeAssistantWsClient,
  automation: (typeof testAutomations)[number]
): Promise<EntityRegistryEntry> {
  // Allow Home Assistant time to create and register the automation after the API request.
  for (let attempt = 0; attempt < 20; attempt++) {
    const registries = await client.getRegistries();

    const createdEntity = registries.entities.find(
      (entry) =>
        entry.entity_id === automation.entity_id &&
        entry.platform === automation.platform &&
        entry.unique_id === automation.unique_id
    );

    if (createdEntity) {
      return createdEntity;
    }

    // Retry after a short delay because registry updates are not necessarily immediate.
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Home Assistant did not create entity "${automation.entity_id}".`);
}

/**
 * Applies fixture-defined registry properties to an automation.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param entity - Existing automation registry entry.
 * @param expected - Expected automation registry properties.
 * @returns Whether any registry properties were updated.
 */
async function updateAutomation(
  client: HomeAssistantWsClient,
  entity: EntityRegistryEntry,
  expected: (typeof testAutomations)[number] & { name: string }
): Promise<boolean> {
  // Calculate only the properties that differ from the fixture.
  const updates = getEntityUpdates(entity, expected);

  if (Object.keys(updates).length === 0) {
    return false;
  }

  // Report which registry properties are being restored.
  console.log(`  Automation ${entity.entity_id}: updating ${Object.keys(updates).join(', ')}`);

  // Restore the fixture-defined properties in the Home Assistant registry.
  await client.call('config/entity_registry/update', {
    entity_id: entity.entity_id,
    ...updates,
  });

  return true;
}

/**
 * Creates or updates a single test automation.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @param automation - Automation fixture to provision.
 * @returns Whether the automation was created, updated or left unchanged.
 * @throws {Error} If an automation exists with an unexpected registry identity.
 */
async function provisionAutomation(
  client: HomeAssistantWsClient,
  haUrl: string,
  haToken: string,
  automation: (typeof testAutomations)[number]
): Promise<'created' | 'updated' | 'unchanged'> {
  const expected = getExpectedAutomation(automation);
  const registries = await client.getRegistries();
  const existing = registries.entities.find((entry) => entry.entity_id === automation.entity_id);

  if (existing) {
    // Refuse to modify an entity that happens to share the fixture's entity ID but has a different identity.
    if (existing.platform !== automation.platform || existing.unique_id !== automation.unique_id) {
      throw new Error(`Entity "${automation.entity_id}" exists with an unexpected registry identity.`);
    }

    return (await updateAutomation(client, existing, expected)) ? 'updated' : 'unchanged';
  }

  await createAutomation(haUrl, haToken, expected);

  // Wait for the newly created automation to appear in the registry before applying its remaining properties.
  const createdEntity = await waitForCreatedAutomation(client, automation);

  await updateAutomation(client, createdEntity, expected);

  return 'created';
}

/**
 * Creates or updates the configured test automations.
 *
 * Automations are created when they do not exist. Existing automations have
 * all fixture-defined registry properties restored when they differ.
 *
 * @param client - The Home Assistant WebSocket client.
 * @param haUrl - The Home Assistant URL.
 * @param haToken - The Home Assistant access token.
 * @returns The changes made to the automation registry.
 * @throws {Error} If an automation cannot be created, updated or verified.
 */
export async function provisionAutomations(
  client: HomeAssistantWsClient,
  haUrl: string,
  haToken: string
): Promise<ProvisioningChanges> {
  const changes = createChanges();

  for (const automation of testAutomations) {
    const result = await provisionAutomation(client, haUrl, haToken, automation);

    if (result === 'created') {
      changes.created.push(automation.entity_id);
    } else if (result === 'updated') {
      changes.updated.push(automation.entity_id);
    }
  }

  return changes;
}
