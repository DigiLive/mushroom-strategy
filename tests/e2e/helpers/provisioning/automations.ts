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
  const registries = await client.getRegistries();

  for (const automation of testAutomations) {
    const existing = registries.entities.find((entry) => entry.entity_id === automation.entity_id);

    const expected = {
      ...automation,
      name: automation.name ?? getEntityName(automation.entity_id),
    };

    if (existing) {
      if (existing.platform !== automation.platform || existing.unique_id !== automation.unique_id) {
        throw new Error(`Entity "${automation.entity_id}" exists with an unexpected registry identity.`);
      }

      const updates = getEntityUpdates(existing, expected);

      if (Object.keys(updates).length > 0) {
        console.log(`  Automation ${automation.entity_id}: updating ${Object.keys(updates).join(', ')}`);

        await client.call('config/entity_registry/update', {
          entity_id: automation.entity_id,
          ...updates,
        });

        changes.updated.push(automation.entity_id);
      }

      continue;
    }

    await requestConfig(
      haUrl,
      haToken,
      `config/automation/config/${encodeURIComponent(automation.unique_id)}`,
      'POST',
      {
        alias: expected.name,
        description: '',
        trigger: [],
        condition: [],
        action: [],
        mode: 'single',
      }
    );

    let createdEntity: EntityRegistryEntry | undefined;

    for (let attempt = 0; attempt < 20; attempt++) {
      const updatedRegistries = await client.getRegistries();

      createdEntity = updatedRegistries.entities.find(
        (entry) =>
          entry.entity_id === automation.entity_id &&
          entry.platform === automation.platform &&
          entry.unique_id === automation.unique_id
      );

      if (createdEntity) {
        break;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    if (!createdEntity) {
      throw new Error(`Home Assistant did not create entity "${automation.entity_id}".`);
    }

    const updates = getEntityUpdates(createdEntity, expected);

    if (Object.keys(updates).length > 0) {
      await client.call('config/entity_registry/update', {
        entity_id: automation.entity_id,
        ...updates,
      });
    }

    changes.created.push(automation.entity_id);
  }

  return changes;
}
