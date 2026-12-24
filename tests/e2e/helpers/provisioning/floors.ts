import type { ProvisioningChanges } from '../../types/provisioning';

import { testFloors } from '../../fixtures/structure';
import type { HomeAssistantWsClient } from '../ha-ws';

/**
 * Creates an empty provisioning changes result.
 *
 * @returns An empty provisioning changes result.
 */
function createChanges(): ProvisioningChanges {
  return {
    created: [],
    updated: [],
    removed: [],
  };
}

/**
 * Creates missing floors and updates existing floors only when necessary.
 *
 * @param client - The Home Assistant WebSocket client.
 * @returns The floor changes.
 */
export async function provisionFloors(client: HomeAssistantWsClient): Promise<ProvisioningChanges> {
  const registries = await client.getRegistries();
  const changes = createChanges();

  for (const floor of testFloors) {
    const existing = registries.floors.find((entry) => entry.floor_id === floor.floor_id);

    if (existing) {
      const differs = existing.name !== floor.name || existing.icon !== floor.icon || existing.level !== floor.level;

      if (!differs) {
        continue;
      }

      await client.call('config/floor_registry/update', {
        floor_id: floor.floor_id,
        name: floor.name,
        icon: floor.icon,
        level: floor.level,
      });

      changes.updated.push(floor.floor_id);
      continue;
    }

    const created = await client.call<{ floor_id: string }>('config/floor_registry/create', {
      name: floor.name,
      icon: floor.icon,
      level: floor.level,
    });

    if (created.floor_id !== floor.floor_id) {
      throw new Error(`Expected floor ID "${floor.floor_id}" but Home Assistant generated "${created.floor_id}".`);
    }

    changes.created.push(floor.floor_id);
  }

  return changes;
}
