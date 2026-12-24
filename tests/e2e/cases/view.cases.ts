import type { StrategyOptionCase } from '../types/test-cases';

import { TEST_ICON } from '../fixtures/structure';

/**
 * E2E test cases for view options of the dashboard strategy.
 */
export const VIEW_CASES: StrategyOptionCase[] = [
  {
    name: 'View Options: Built-in view hidden',
    viewPath: 'home',
    options: {
      views: {
        switch: {
          hidden: true,
        },
      },
    },
    snapshot: 'view-options-hidden',
  },
  {
    name: 'View Options: Custom title and icon',
    viewPath: 'home',
    options: {
      views: {
        light: {
          title: 'Test Lights',
          icon: TEST_ICON,
        },
      },
    },
    snapshot: 'view-options-title-icon',
  },
  {
    name: 'View Options: Custom ordering',
    viewPath: 'home',
    options: {
      show_positions: true,
      views: {
        scene: {
          order: 10,
        },
        light: {
          order: 20,
        },
        fan: {
          order: 30,
        },
      },
    },
    snapshot: 'view-options-order-custom',
  },
  {
    name: 'View Options: Special ordering values',
    viewPath: 'home',
    options: {
      show_positions: true,
      views: {
        fan: {
          order: '__NEGATIVE_INFINITY__',
        },
        scene: {
          order: '__INFINITY__',
        },
        climate: {
          order: '__UNDEFINED__',
        },
      },
    },
    snapshot: 'view-options-order-special',
  },
  {
    name: 'View Options: Extra view',
    viewPath: 'test-view',
    options: {
      extra_views: [
        {
          title: 'Test View',
          path: 'test-view',
          icon: TEST_ICON,
          cards: [
            {
              type: 'markdown',
              content: 'Extra view test',
            },
          ],
        },
      ],
    },
    snapshot: 'view-options-extra-view',
  },
];
