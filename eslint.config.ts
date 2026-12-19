import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';
import prettierPlugin from 'eslint-plugin-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';





/**
 * ESLint configuration file. Following Flat Config standards for ESLint v10. Applying names to blocks for better
 * transparency in the inspector.
 */
export default defineConfig(
  globalIgnores(['.venv/', 'dist/', 'node_modules/']),

  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,

  {
    name: 'main-project-rules',
    files: ['**/*.{js,mjs,cjs,ts,mts}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
      },
    },
    rules: {
      '@typescript-eslint/no-empty-function': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      'no-console': 'off',
      'no-empty-function': 'off',
      'no-unused-vars': 'off',
    },
  },

  {
    name: 'tsdoc-rules',
    files: ['**/*.{ts,mts}'],
    extends: [jsdoc.configs['flat/recommended-tsdoc']],
    settings: {
      jsdoc: {
        tagNamePreference: {
          template: 'typeParam',
        },
      },
    },
    rules: {
      'jsdoc/check-tag-names': [
        'warn',
        {
          typed: false,
        },
      ],
      'jsdoc/tag-lines': ['warn', 'any', { startLines: 1, endLines: 0 }],
      'jsdoc/require-hyphen-before-param-description': ['warn', 'always'],
    },
  },

  {
    name: 'prettier-final-override',
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      ...prettierConfig.rules,
      'prettier/prettier': 'error',
      'max-len': [
        'warn',
        {
          code: 120,
          comments: 120,
          ignoreUrls: true,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
        },
      ],
    },
  }
);
