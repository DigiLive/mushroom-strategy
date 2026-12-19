import { PersonCardConfig } from '@digilive/lovelace-mushroom-types';

/**
 * Determines whether a value is a non-null object that is not an array.
 *
 * @param value - Value to inspect.
 * @returns True when the value is a record.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Checks whether a value is a Mushroom person card.
 *
 * @param value - Dashboard configuration value to inspect.
 * @returns `true` if the value is a Mushroom person card with an entity ID.
 */
export function isPersonCard(value: unknown): value is PersonCardConfig & { entity: string } {
  return isRecord(value) && value.type === 'custom:mushroom-person-card' && typeof value.entity === 'string';
}
