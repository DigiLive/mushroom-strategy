import type { StrategyOptionCase } from '../types/test-cases';

import { AREAS_CASES } from './area.cases';
import { BADGE_CASES } from './badge.cases';
import { CARD_CASES } from './card.cases';
import { DOMAIN_CASES } from './domain.cases';
import { EXTRA_CARDS_CASES } from './extra-cards.cases';
import { GENERIC_CASES } from './generic.cases';
import { HOME_VIEW_CASES } from './homeview.cases';
import { QUICK_ACCESS_CASES } from './quick-access.cases';
import { VIEW_CASES } from './view.cases';

/**
 * Aggregated list of all `custom:mushroom-strategy` option test cases across case modules.
 */
export const OPTION_CASES: StrategyOptionCase[] = [
  ...GENERIC_CASES,
  ...AREAS_CASES,
  ...CARD_CASES,
  ...DOMAIN_CASES,
  ...HOME_VIEW_CASES,
  ...BADGE_CASES,
  ...QUICK_ACCESS_CASES,
  ...EXTRA_CARDS_CASES,
  ...VIEW_CASES,
];
