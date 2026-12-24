import { EntityRegistryEntry } from '@digilive/home-assistant-frontend-types';

/**
 * Gets fixture-defined registry properties that differ from an entity.
 *
 * A scene's original_name is used when its registry name is null.
 *
 * @param existing - The existing entity registry entry.
 * @param expected - The expected fixture properties.
 * @returns The properties that need updating.
 */
export function getEntityUpdates(
  existing: EntityRegistryEntry,
  expected: Record<string, unknown>
): Record<string, unknown> {
  const updates: Record<string, unknown> = {};

  for (const [property, value] of Object.entries(expected)) {
    if (property === 'entity_id' || property === 'platform' || property === 'unique_id') {
      continue;
    }

    const current =
      property === 'name' && existing.name === null
        ? existing.original_name
        : existing[property as keyof EntityRegistryEntry];

    if (current !== value) {
      updates[property] = value;
    }
  }

  return updates;
}
