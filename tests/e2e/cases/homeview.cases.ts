import type { StrategyOptionCase } from '../types/test-cases';

import { assertResponsivePersonCards } from '../helpers/person-card-assertions';

/**
 * E2E test cases specific to the generated home dashboard view.
 */
export const HOME_VIEW_CASES: StrategyOptionCase[] = [
  {
    name: 'Home view: Responsive person cards',
    viewPath: 'home',
    options: {},
    snapshot: 'home-view',

    /**
     * Verifies that every registered person appears exactly once in both responsive layouts.
     *
     * @param config - Generated Lovelace dashboard configuration.
     * @param registries - Loaded Home Assistant registries.
     */
    assertConfig: (config, registries) => {
      const homeView = config.views.find((view) => view.path === 'home');

      if (!homeView) {
        throw new Error('Generated dashboard does not contain the home view');
      }

      const personEntityIds = registries.entities
        .filter((entity) => entity.entity_id.startsWith('person.'))
        .map((entity) => entity.entity_id);

      assertResponsivePersonCards(homeView, personEntityIds);
    },
  },
];
