import type { LovelaceConfig } from '@digilive/home-assistant-frontend-types';

import { isRecord } from './type-guards';

/**
 * Checks whether a value represents a Mushroom person card.
 *
 * @param value - Value to inspect.
 * @returns `true` if the value is a Mushroom person card.
 */
function isPersonCard(value: unknown): boolean {
  return isRecord(value) && value.type === 'custom:mushroom-person-card';
}

/**
 * Removes person cards and card containers that become empty as a result.
 *
 * @param value - Configuration value to normalize.
 * @returns The normalized value, or `undefined` when the value should be removed.
 */
function removePersonCards(value: unknown): unknown {
  if (isPersonCard(value)) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value.map(removePersonCards).filter((item) => item !== undefined);
  }

  if (isRecord(value)) {
    const normalized = Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, removePersonCards(nested)])
    );

    if (Array.isArray(value.cards) && normalized.cards instanceof Array && normalized.cards.length === 0) {
      return undefined;
    }

    return normalized;
  }

  return value;
}

/**
 * Creates a normalized dashboard configuration for snapshot comparison.
 *
 * The original configuration remains unchanged and can still be used for
 * assertions against dynamically generated person cards.
 *
 * @param config - Generated Lovelace dashboard configuration.
 * @returns A copy of the dashboard configuration without person cards or empty parent containers.
 */
export function normalizeDashboardConfig(config: LovelaceConfig): LovelaceConfig {
  return removePersonCards(config) as LovelaceConfig;
}
