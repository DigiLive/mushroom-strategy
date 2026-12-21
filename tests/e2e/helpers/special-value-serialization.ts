import type { LovelaceConfig, LovelaceViewConfig } from '@digilive/home-assistant-frontend-types';
import type { Page } from '@playwright/test';

import type { DashboardInfo, ViewInfo } from '../../../src/types/strategy/strategy-generics';

/**
 * Installs interception for the Mushroom Strategy entry points.
 *
 * Special value marker strings are restored immediately before the strategy
 * processes its configuration.
 *
 * @param page - Playwright page on which to install the interception.
 */
export async function installJsonValueRestoration(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // JSON cannot represent undefined or infinite numbers.
    // These marker strings are used in test options and restored in the browser.
    const SPECIAL_VALUES: Record<string, unknown> = {
      __UNDEFINED__: undefined,
      __INFINITY__: Infinity,
      __NEGATIVE_INFINITY__: -Infinity,
    };

    /**
     * Restores special value markers recursively and logs each replacement.
     *
     * @param value - Value to inspect and restore.
     * @param path - Property path of the current value.
     */
    function restoreSpecialValues(value: unknown, path = ''): void {
      // Handle arrays separately because their values are accessed by index.
      if (Array.isArray(value)) {
        value.forEach((nested: unknown, index) => {
          const nestedPath = `${path}[${index}]`;

          if (typeof nested === 'string' && nested in SPECIAL_VALUES) {
            // Replace the marker with its actual JavaScript value.
            value[index] = SPECIAL_VALUES[nested];

            console.log(`[JSON Value Restoration] ${nestedPath}: ${nested} →`, value[index]);
          } else {
            // Continue searching inside nested arrays and objects.
            restoreSpecialValues(nested, nestedPath);
          }
        });

        return;
      }

      // Primitive values and null cannot contain nested values.
      if (value === null || typeof value !== 'object') {
        return;
      }

      // Inspect every property of an object, including nested configuration.
      for (const [key, nested] of Object.entries(value)) {
        const nestedPath = path ? `${path}.${key}` : key;

        if (typeof nested === 'string' && nested in SPECIAL_VALUES) {
          // Replace the marker directly on the original configuration object.
          (value as Record<string, unknown>)[key] = SPECIAL_VALUES[nested];

          console.log(`[JSON Value Restoration] ${nestedPath}: ${nested} →`, (value as Record<string, unknown>)[key]);
        } else {
          // Recursively inspect the property's value.
          restoreSpecialValues(nested, nestedPath);
        }
      }
    }

    // Describes the static methods exposed by the registered strategy element.
    interface StrategyConstructor extends CustomElementConstructor {
      generateDashboard: (info: DashboardInfo) => Promise<LovelaceConfig>;
      generateView: (info: ViewInfo) => Promise<LovelaceViewConfig>;
    }

    /**
     * Wraps the strategy generators to restore special values before execution.
     *
     * @param strategy - Registered Mushroom Strategy constructor.
     */
    function interceptStrategy(strategy: StrategyConstructor): void {
      // Preserve the original method so the strategy can still generate its dashboard.
      const originalGenerateDashboard = strategy.generateDashboard;

      // Restore special values before the dashboard generator processes its options.
      strategy.generateDashboard = async function (info: DashboardInfo): Promise<LovelaceConfig> {
        console.log('[JSON Value Restoration] Intercepted generateDashboard.');
        restoreSpecialValues(info);

        return originalGenerateDashboard.call(this, info);
      };

      // Preserve the original view generator as well.
      const originalGenerateView = strategy.generateView;

      // Apply the same restoration when an individual view is generated.
      strategy.generateView = async function (info: ViewInfo): Promise<LovelaceViewConfig> {
        console.log('[JSON Value Restoration] Intercepted generateView.');
        restoreSpecialValues(info);

        return originalGenerateView.call(this, info);
      };

      console.log('[JSON Value Restoration] Strategy entry points patched.');
    }

    // Wait until Home Assistant has registered the strategy custom element.
    // This ensures its static methods exist before we replace them.
    void customElements.whenDefined('ll-strategy-mushroom-strategy').then(() => {
      const strategy = customElements.get('ll-strategy-mushroom-strategy') as StrategyConstructor;
      interceptStrategy(strategy);
    });
  });
}
