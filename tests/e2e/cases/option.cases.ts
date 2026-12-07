import type { StrategyOptionCase } from '../types/test-cases';

import { AREAS_CASES } from './areas.cases';
import { GENERIC_CASES } from './generic.cases';
import { HOME_VIEW_CASES } from './homeview.cases';

/**
 * Aggregated list of all `custom:mushroom-strategy` option test cases across case modules.
 */
export const OPTION_CASES: StrategyOptionCase[] = [
  ...GENERIC_CASES,
  ...HOME_VIEW_CASES,
  ...AREAS_CASES,
  //...CARD_OPTIONS_CASES,
  //...CHIPS_CASES,
  //...DOMAINS_CASES,
  //...EXTRA_CARDS_CASES,
  //...EXTRA_VIEWS_CASES,
  //...QUICK_ACCESS_CARDS_CASES,
  //...VIEWS_CASES,
];
