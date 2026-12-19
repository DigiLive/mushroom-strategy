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
    snapshot: 'home-view-person-cards',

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
  {
    name: 'Home View: Hiding Sections - Areas',
    viewPath: 'home',
    options: {
      home_view: {
        hidden: {
          areas: true,
          areas_title: false,
          badges: false,
          greeting: false,
          persons: false,
        },
      },
    },
    snapshot: 'home-view-hide-sections-areas',
  },
  {
    name: 'Home View: Hiding Sections - Areas Title',
    viewPath: 'home',
    options: {
      home_view: {
        hidden: {
          areas: false,
          areas_title: true,
          badges: false,
          greeting: false,
          persons: false,
        },
      },
    },
    snapshot: 'home-view-hide-sections-areas-title',
  },
  {
    name: 'Home View: Hiding Sections - Badges',
    viewPath: 'home',
    options: {
      home_view: {
        hidden: {
          areas: false,
          areas_title: false,
          badges: true,
          greeting: false,
          persons: false,
        },
      },
    },
    snapshot: 'home-view-hide-sections-badges',
  },
  {
    name: 'Home View: Hiding Sections - Persons',
    viewPath: 'home',
    options: {
      home_view: {
        hidden: {
          areas: false,
          areas_title: false,
          badges: false,
          greeting: false,
          persons: true,
        },
      },
    },
    snapshot: 'home-view-hide-sections-persons',
  },
  {
    name: 'Home View: Hiding Sections - Greeting',
    viewPath: 'home',
    options: {
      home_view: {
        hidden: {
          areas: false,
          areas_title: false,
          badges: false,
          greeting: true,
          persons: false,
        },
      },
    },
    snapshot: 'home-view-hide-sections-greeting',
  },
  {
    name: 'Home View: Stack Count All',
    viewPath: 'home',
    options: {
      home_view: {
        stack_count: {
          _: 1,
        },
      },
    },
    snapshot: 'home-view-stack-count-all',
  },
  {
    name: 'Home View: Stack Count Persons',
    viewPath: 'home',
    options: {
      home_view: {
        stack_count: {
          persons: 1,
        },
      },
    },
    snapshot: 'home-view-stack-count-persons',
  },
  {
    name: 'Home View: Stack Count Areas',
    viewPath: 'home',
    options: {
      home_view: {
        stack_count: {
          areas: [3, 1],
        },
      },
      areas: {
        basement: {
          type: 'HaAreaCard',
        },
        frontyard: {
          type: 'HaAreaCard',
        },
      },
    },
    snapshot: 'home-view-stack-count-areas',
  },
];
