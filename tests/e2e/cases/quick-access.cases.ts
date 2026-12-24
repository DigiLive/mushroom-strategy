import type { StrategyOptionCase } from '../types/test-cases';

import { TEST_COLOR, TEST_ICON } from '../fixtures/structure';

/**
 * E2E test cases for quick access cards of the dashboard strategy.
 */
export const QUICK_ACCESS_CASES: StrategyOptionCase[] = [
  {
    name: 'Quick Access Cards: Single card',
    viewPath: 'home',
    options: {
      quick_access_cards: [
        {
          type: 'custom:mushroom-template-card',
          primary: 'Test Quick Access Card',
          color: TEST_COLOR,
          icon: TEST_ICON,
        },
      ],
    },
    snapshot: 'quick-access-single-card',
  },
  {
    name: 'Quick Access Cards: Multiple cards',
    viewPath: 'home',
    options: {
      quick_access_cards: [
        {
          type: 'custom:mushroom-template-card',
          primary: 'Test Quick Access Card 1',
          color: TEST_COLOR,
          icon: TEST_ICON,
        },
        {
          type: 'custom:mushroom-template-card',
          primary: 'Test Quick Access Card 2',
          color: TEST_COLOR,
          icon: TEST_ICON,
        },
      ],
    },
    snapshot: 'quick-access-multiple-cards',
  },
  {
    name: 'Quick Access Cards: Nested cards',
    viewPath: 'home',
    options: {
      quick_access_cards: [
        {
          type: 'vertical-stack',
          cards: [
            {
              type: 'custom:mushroom-template-card',
              primary: 'Test Quick Access Card 1',
              color: TEST_COLOR,
              icon: TEST_ICON,
            },
            {
              type: 'custom:mushroom-template-card',
              primary: 'Test Quick Access Card 2',
              color: TEST_COLOR,
              icon: TEST_ICON,
            },
          ],
        },
      ],
    },
    snapshot: 'quick-access-nested-cards',
  },
];
