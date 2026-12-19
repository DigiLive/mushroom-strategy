import type { StrategyOptionCase } from '../types/test-cases';



import { TEST_ICON } from '../fixtures/structure';





/**
 * E2E test cases for entity card options of the dashboard strategy.
 */
export const CARD_CASES: StrategyOptionCase[] = [
  {
    name: 'Card Options: No custom options',
    viewPath: 'lights',
    options: {},
    snapshot: 'card-options-default',
  },
  {
    name: 'Card Options: Hall lights hidden',
    viewPath: 'lights',
    options: {
      card_options: {
        'light.entrance_color_white_lights': {
          hidden: true,
        },
      },
    },
    snapshot: 'card-options-hidden-hall',
  },
  {
    name: 'Card Options: Ceiling lights hidden',
    viewPath: 'lights',
    options: {
      card_options: {
        'light.ceiling_lights': {
          hidden: true,
        },
      },
    },
    snapshot: 'card-options-hidden-ceiling',
  },
  {
    name: 'Card Options: Hall Light By name',
    viewPath: 'lights',
    options: {
      card_options: {
        'light.entrance_color_white_lights': {
          type: 'light',
          icon: TEST_ICON,
        },
      },
    },
    snapshot: 'card-options-hall-light-customization',
  },
  {
    name: 'Card Options: Hall Light By device ID',
    viewPath: 'lights',
    options: {
      card_options: {
        '20479364d6d69cd2b140eb020336f8a7': {
          icon: TEST_ICON,
        },
      },
    },
    snapshot: 'card-options-by-device-id',
  },
];
