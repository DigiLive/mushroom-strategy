import type { StrategyOptionCase } from '../types/test-cases';

import { TEST_COLOR, TEST_ICON } from '../fixtures/structure';

/**
 * E2E test cases for area-specific options of the dashboard strategy.
 */
export const AREAS_CASES: StrategyOptionCase[] = [
  {
    name: 'Area Basement: Custom name and appearance',
    viewPath: 'home',
    options: {
      areas: {
        basement: {
          name: 'Test Basement',
          icon: TEST_ICON,
          icon_color: TEST_COLOR,
        },
      },
    },
    snapshot: 'area-name-appearance',
  },
  {
    name: 'Area Garage: Hidden',
    viewPath: 'home',
    options: {
      areas: {
        garage: {
          hidden: true,
        },
      },
    },
    snapshot: 'area-hidden',
  },
  {
    name: 'Area: Custom ordering',
    viewPath: 'home',
    options: {
      show_positions: true,
      areas: {
        garage: { order: 11 },
        frontyard: { order: 12 },
        basement: { order: 13 },
      },
    },
    snapshot: 'area-order-custom',
  },
  {
    name: 'Area: Equal order values',
    viewPath: 'home',
    options: {
      show_positions: true,
      areas: {
        garage: { order: 11 },
        frontyard: { order: 11 },
        basement: { order: 11 },
      },
    },
    snapshot: 'area-order-equal',
  },
  {
    name: 'Area: Undefined/Null order', // TODO: Document the null value which acts like undefined in the ordering logic.
    viewPath: 'home',
    options: {
      show_positions: true,
      areas: {
        garage: { order: null },
        living_room: { order: '__UNDEFINED__' },
        basement: { order: null },
      },
    },
    snapshot: 'area-order-undefined',
  },
  {
    name: 'Area: Negative infinity order',
    viewPath: 'home',
    options: {
      show_positions: true,
      areas: {
        living_room: { order: '__NEGATIVE_INFINITY__' },
        basement: { order: '__NEGATIVE_INFINITY__' },
      },
    },
    snapshot: 'area-order-negative-infinity',
  },
  {
    name: 'Area: Positive infinity order',
    viewPath: 'home',
    options: {
      show_positions: true,
      areas: {
        basement: { order: '__INFINITY__' },
      },
    },
    snapshot: 'area-order-positive-infinity',
  },
  {
    name: 'Area Attic Landing: Extra cards',
    viewPath: 'attic_landing',
    options: {
      areas: {
        attic_landing: {
          extra_cards: [
            {
              type: 'markdown',
              content: 'Area extra card test',
            },
          ],
        },
      },
    },
    snapshot: 'area-extra-cards',
  },
  {
    name: 'Area Frontyard: Home Assistant area card',
    viewPath: 'home',
    options: {
      areas: {
        frontyard: {
          type: 'HaAreaCard',
        },
      },
    },
    snapshot: 'area-ha-area-card',
  },
  {
    name: 'Area: Options for all areas',
    viewPath: 'home',
    options: {
      areas: {
        _: {
          type: 'HaAreaCard',
        },
      },
    },
    snapshot: 'area-all-options',
  },
  {
    name: 'Area Kitchen: Specific options over _',
    viewPath: 'home',
    options: {
      areas: {
        _: {
          type: 'HaAreaCard',
        },
        kitchen: {
          type: 'default',
        },
      },
    },
    snapshot: 'area-specific-precedence',
  },
  {
    name: 'Area Undisclosed: hidden',
    viewPath: 'home',
    options: {
      areas: {
        undisclosed: {
          hidden: true,
        },
      },
    },
    snapshot: 'area-undisclosed-hidden',
  },
];
