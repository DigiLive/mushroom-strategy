import type { StrategyOptionCase } from '../types/test-cases';





/**
 * E2E test cases for domain-specific options of the dashboard strategy.
 */
export const DOMAIN_CASES: StrategyOptionCase[] = [
  {
    name: 'Domain Options: No custom options - Home View',
    viewPath: 'home',
    options: {},
    snapshot: 'domain-options-default-home',
  },
  {
    name: 'Domain Options: No custom options - Area View',
    viewPath: 'hall',
    options: {},
    snapshot: 'domain-options-default-area',
  },
  {
    name: 'Domain Options: Light hidden',
    viewPath: 'hall',
    options: {
      domains: {
        light: {
          hidden: true,
        },
      },
    },
    snapshot: 'domain-options-hidden',
  },
  // TODO: Add Config entities to the test fixtures.
  {
    name: 'Domain Light Options: Include config entities',
    viewPath: 'hall',
    options: {
      domains: {
        light: {
          hide_config_entities: false,
        },
      },
    },
    snapshot: 'domain-options-config-entities',
  },
  // TODO: Add Diagnostic entities to the test fixtures.
  {
    name: 'Domain Light Options: Include diagnostic entities',
    viewPath: 'light',
    options: {
      domains: {
        light: {
          hide_diagnostic_entities: false,
        },
      },
    },
    snapshot: 'domain-options-diagnostic-entities',
  },
  // TODO: Add unavailable entities to the test fixtures.
  {
    name: 'Domain Light Options: Hide unavailable entities',
    viewPath: 'light',
    options: {
      domains: {
        light: {
          hide_unavailable_entities: true,
        },
      },
    },
    snapshot: 'domain-options-unavailable-entities',
  },
  {
    name: 'Domain Light Options: Controls hidden',
    viewPath: 'light',
    options: {
      domains: {
        light: {
          show_controls: false,
        },
      },
    },
    snapshot: 'domain-options-controls-hidden',
  },
  {
    name: 'Domain Light Options: Custom title',
    viewPath: 'hall',
    options: {
      domains: {
        light: {
          title: 'Test Lights',
        },
      },
    },
    snapshot: 'domain-options-custom-title',
  },
  {
    name: 'Domain Options: Custom ordering',
    viewPath: 'living_room',
    options: {
      show_positions: true,
      domains: {
        scene: {
          order: 10,
        },
        light: {
          order: 20,
        },
      },
    },
    snapshot: 'domain-options-order-custom',
  },
  {
    name: 'Domain Options: Equal order values',
    viewPath: 'living_room',
    options: {
      show_positions: true,
      domains: {
        scene: {
          order: 10,
        },
        light: {
          order: 10,
        },
      },
    },
    snapshot: 'domain-options-order-equal',
  },
  {
    name: 'Domain Options: Undefined order',
    viewPath: 'living_room',
    options: {
      show_positions: true,
      domains: {
        scene: {
          order: '__UNDEFINED__',
        },
      },
    },
    snapshot: 'domain-options-order-undefined',
  },
  {
    name: 'Domain Options: Negative infinity order',
    viewPath: 'living_room',
    options: {
      show_positions: true,
      domains: {
        scene: {
          order: '__NEGATIVE_INFINITY__',
        },
      },
    },
    snapshot: 'domain-options-order-negative-infinity',
  },
  {
    name: 'Domain Options: Positive infinity order',
    viewPath: 'living_room',
    options: {
      show_positions: true,
      domains: {
        scene: {
          order: '__INFINITY__',
        },
      },
    },
    snapshot: 'domain-options-order-positive-infinity',
  },
  {
    name: 'Domain Options: Options for all domains',
    viewPath: 'living_room',
    options: {
      domains: {
        _: {
          stack_count: 2,
        },
      },
    },
    snapshot: 'domain-options-all-domains',
  },
  {
    name: 'Domain Options: Miscellaneous Hidden',
    viewPath: 'backyard',
    options: {
      domains: {
        default: {
          hidden: true,
        },
      },
    },
    snapshot: 'domain-options-default-hidden',
  },
  {
    name: 'Domain Default Options: Hidden Automation',
    viewPath: 'backyard',
    options: {
      domains: {
        default: {
          hidden_domains: ['automation'],
        },
      },
    },
    snapshot: 'domain-options-hidden-miscellaneous-domains',
  },
];
