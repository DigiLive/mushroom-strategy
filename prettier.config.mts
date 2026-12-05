import type { Config } from 'prettier';

const config: Config = {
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
};

try {
  await import('@ianvs/prettier-plugin-sort-imports');

  config.plugins = ['@ianvs/prettier-plugin-sort-imports'];
  config.importOrder = [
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
  ];
  config.importOrderTypeScriptVersion = '6.0.0';
} catch (error) {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 'ERR_MODULE_NOT_FOUND') {
    throw error;
  }
}

export default config;
