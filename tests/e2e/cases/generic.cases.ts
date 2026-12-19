import type { StrategyOptionCase } from '../types/test-cases';

/**
 * E2E test cases for top-level generic options of the dashboard strategy.
 */
export const GENERIC_CASES: StrategyOptionCase[] = [
  {
    name: 'Generic: Default options',
    viewPath: 'home',
    options: {},
    snapshot: 'generic-default-dashboard',
  },
  {
    name: 'Generic: Show positions',
    viewPath: 'home',
    options: {
      show_positions: true,
    },
    snapshot: 'generic-show-positions',
  },
];
