import type { Config } from 'prettier';

/**
 * Prettier plugins used by this configuration.
 */
const plugins = ['@ianvs/prettier-plugin-sort-imports'];

/**
 * Prettier formatting and plugin-specific options.
 */
const config: Config = {
  // General formatting.
  arrowParens: 'always',
  bracketSpacing: true,
  endOfLine: 'lf',
  jsxSingleQuote: true,
  printWidth: 120,
  proseWrap: 'preserve',
  quoteProps: 'as-needed',
  semi: true,
  singleQuote: true,
  tabWidth: 2,
  trailingComma: 'es5',
  useTabs: false,

  // Import sorting.
  importOrder: [
    '^node:',
    '<BUILTIN_MODULES>',
    '',
    '<THIRD_PARTY_MODULES>',
    '',
    '^(\\.\\./)+types(/|$)|^\\./types(/|$)',
    '',
    '^(\\.\\./)+(utilities|translations)(/|$)|^\\./(utilities|translations)(/|$)',
    '',
    '^(\\.\\./)+(views|cards|badges)(/|$)|^\\./(views|cards|badges)(/|$)',
    '',
    '^[.][.]',
    '',
    '^[.]',
  ],
  importOrderTypeScriptVersion: '6.0.0',
};

/**
 * Load the configured plugins when they are available.
 *
 * The configuration remains usable in environments where plugins cannot be resolved, such as isolated CI analysis
 * environments.
 */
try {
  await Promise.all(plugins.map((plugin) => import(plugin)));
  config.plugins = plugins;
} catch (error) {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 'ERR_MODULE_NOT_FOUND') {
    throw error;
  }
}

export default config;
