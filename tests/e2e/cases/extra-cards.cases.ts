import type { StrategyOptionCase } from '../types/test-cases';

import { TEST_COLOR, TEST_ICON } from '../fixtures/structure';

/**
 * E2E test cases for extra cards of the dashboard strategy.
 */
export const EXTRA_CARDS_CASES: StrategyOptionCase[] = [
  {
    name: 'Extra Cards: Single card',
    viewPath: 'home',
    options: {
      extra_cards: [
        {
          type: 'custom:mushroom-template-card',
          primary: 'Test Extra Card',
          color: TEST_COLOR,
          icon: TEST_ICON,
        },
      ],
    },
    snapshot: 'extra-cards-single-card',
  },
  {
    name: 'Extra Cards: Multiple cards',
    viewPath: 'home',
    options: {
      extra_cards: [
        {
          type: 'custom:mushroom-template-card',
          primary: 'Test Extra Card 1',
          color: TEST_COLOR,
          icon: TEST_ICON,
        },
        {
          type: 'custom:mushroom-template-card',
          primary: 'Test Extra Card 2',
          color: TEST_COLOR,
          icon: TEST_ICON,
        },
      ],
    },
    snapshot: 'extra-cards-multiple-cards',
  },
  {
    name: 'Extra Cards: Nested cards',
    viewPath: 'home',
    options: {
      extra_cards: [
        {
          type: 'vertical-stack',
          cards: [
            {
              type: 'custom:mushroom-template-card',
              primary: 'Test Extra Card 1',
              color: TEST_COLOR,
              icon: TEST_ICON,
            },
            {
              type: 'custom:mushroom-template-card',
              primary: 'Test Extra Card 2',
              color: TEST_COLOR,
              icon: TEST_ICON,
            },
          ],
        },
      ],
    },
    snapshot: 'extra-cards-nested-cards',
  },
];
