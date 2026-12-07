import { PersonCardConfig } from '@digilive/lovelace-mushroom-types';
import { expect } from '@playwright/test';

import { isPersonCard, isRecord } from './type-guards';

/**
 * Media queries used by Mushroom Strategy for its responsive person-card layouts.
 */
const PERSON_LAYOUTS = {
  narrow: '(max-width: 1343px)',
  wide: '(min-width: 1344px)',
} as const;

/**
 * Default configuration expected for generated person cards.
 */
const DEFAULT_PERSON_CARD_CONFIG = {
  type: 'custom:mushroom-person-card',
  layout: 'vertical',
  primary_info: 'none',
  secondary_info: 'none',
  icon_type: 'entity-picture',
} satisfies Partial<PersonCardConfig>;

/**
 * Represents a generated Mushroom person card.
 */
type PersonCard = Record<string, unknown> & {
  entity: string;
};

/**
 * Recursively collects person cards from a dashboard section.
 *
 * @param value - Dashboard configuration value to inspect.
 * @returns All person cards found.
 */
function collectPersonCards(value: unknown): PersonCard[] {
  if (isPersonCard(value)) {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(collectPersonCards);
  }

  if (isRecord(value)) {
    return Object.values(value).flatMap(collectPersonCards);
  }

  return [];
}

/**
 * Collects person cards from sections matching a responsive media query.
 *
 * @param view - Generated Lovelace view to inspect.
 * @param mediaQuery - Responsive media query identifying the layout.
 * @returns Person cards found in the matching sections.
 */
function collectPersonCardsForLayout(view: unknown, mediaQuery: string): PersonCard[] {
  if (!isRecord(view) || !Array.isArray(view.sections)) {
    throw new Error('Generated dashboard view does not contain sections');
  }

  const matchingSections = view.sections.filter((section) => {
    if (!isRecord(section) || !Array.isArray(section.visibility)) {
      return false;
    }

    return section.visibility.some(
      (condition) => isRecord(condition) && condition.condition === 'screen' && condition.media_query === mediaQuery
    );
  });

  return matchingSections.flatMap(collectPersonCards);
}

/**
 * Asserts the default configuration of a generated person card.
 *
 * @param card - Generated person card to inspect.
 */
function assertDefaultPersonCardConfig(card: PersonCard): void {
  expect(card).toMatchObject(DEFAULT_PERSON_CARD_CONFIG);
}

/**
 * Asserts that every registered person has exactly one person card in both responsive layouts.
 *
 * Also verifies the default configuration of one generated person card.
 *
 * @param view - Generated home dashboard view to inspect.
 * @param expectedEntityIds - Entity IDs of all registered persons.
 */
export function assertResponsivePersonCards(view: unknown, expectedEntityIds: string[]): void {
  const expected = [...expectedEntityIds].sort();

  let defaultConfigChecked = false;

  for (const [layout, mediaQuery] of Object.entries(PERSON_LAYOUTS)) {
    const cards = collectPersonCardsForLayout(view, mediaQuery);
    const actual = cards.map((card) => card.entity).sort();

    expect(actual, `Person cards in the ${layout} layout must contain every registered person exactly once`).toEqual(
      expected
    );

    if (!defaultConfigChecked && cards.length > 0) {
      assertDefaultPersonCardConfig(cards[0]);
      defaultConfigChecked = true;
    }
  }
}
