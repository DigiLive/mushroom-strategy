import type { StrategyOptionCase } from '../types/test-cases';

import { TEST_COLOR, TEST_ICON } from '../fixtures/structure';

/**
 * E2E test cases for badge options of the dashboard strategy.
 */
export const BADGE_CASES: StrategyOptionCase[] = [
  {
    name: 'Badge Options: Hide Even',
    viewPath: 'home',
    options: {
      badges: {
        light_count: false,
        fan_count: false,
        cover_count: false,
      },
    },
    snapshot: 'badge-options-hidden-even',
  },
  {
    name: 'Badge Options: Hide Odd',
    viewPath: 'home',
    options: {
      badges: {
        switch_count: false,
        climate_count: false,
      },
    },
    snapshot: 'badge-options-hidden-odd',
  },
  {
    name: 'Badge Options: Custom weather entity',
    viewPath: 'home',
    options: {
      badges: {
        weather_entity: 'weather.demo_weather_south',
      },
    },
    snapshot: 'badge-options-weather-entity',
  },
  {
    name: 'Badge Options: Extra badges',
    viewPath: 'home',
    options: {
      badges: {
        extra_badges: [
          {
            type: 'custom:mushroom-template-badge',
            content: 'Test badge',
            icon: TEST_ICON,
            color: TEST_COLOR,
          },
        ],
      },
    },
    snapshot: 'badge-options-extra-badges',
  },
];
