import type { ProvisioningChanges } from '../../types/provisioning';

import { testAreas } from '../../fixtures/structure';
import type { HomeAssistantWsClient } from '../ha-ws';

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
 * Creates or updates the configured test areas.
 *
 * Areas are created when they do not exist. Existing areas are updated only
 * when their configured name, floor or icon differs from the fixture.
 *
 * @param client - The Home Assistant WebSocket client.
 * @returns The changes made to the area registry.
 * @throws {Error} If an area cannot be created, updated or verified.
 */
export async function provisionAreas(client: HomeAssistantWsClient): Promise<ProvisioningChanges> {
  const changes = createChanges();
  const registries = await client.getRegistries();

  for (const area of testAreas) {
    const existing = registries.areas.find((entry) => entry.area_id === area.area_id);

    if (existing) {
      const needsUpdate =
        existing.name !== area.name || existing.floor_id !== area.floor_id || existing.icon !== area.icon;

      if (needsUpdate) {
        await client.call('config/area_registry/update', {
          area_id: area.area_id,
          name: area.name,
          floor_id: area.floor_id,
          icon: area.icon,
        });

        changes.updated.push(area.area_id);
      }

      continue;
    }

    const result = await client.call<{ area_id: string }>('config/area_registry/create', {
      name: area.name,
      floor_id: area.floor_id,
      icon: area.icon,
    });

    if (result.area_id !== area.area_id) {
      throw new Error(`Home Assistant created area "${result.area_id}" instead of "${area.area_id}".`);
    }

    changes.created.push(area.area_id);
  }

  return changes;
}
