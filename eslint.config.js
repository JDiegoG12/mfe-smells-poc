import js from '@eslint/js';
import eslintReact from '@eslint-react/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettierConfig from 'eslint-config-prettier/flat';
import jsdoc from 'eslint-plugin-jsdoc';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Size and complexity budgets mandated by CLAUDE.md. Blank lines and comments are
 * excluded so that documenting a function never pushes it over the limit.
 */
const SIZE_AND_COMPLEXITY_RULES = {
  'max-lines-per-function': [
    'error',
    { max: 40, skipBlankLines: true, skipComments: true, IIFEs: true },
  ],
  'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
  complexity: ['error', 10],
  'max-depth': ['error', 3],
  'max-params': ['error', 4],
};

/**
 * Naming conventions from CLAUDE.md. Booleans carry an intent prefix so that a
 * reader can tell a flag from a value without looking up its type.
 */
const NAMING_CONVENTION_RULE = [
  'error',
  { selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
  {
    selector: 'variable',
    types: ['boolean'],
    format: ['PascalCase'],
    prefix: ['is', 'has', 'should'],
  },
  { selector: 'variable', modifiers: ['const', 'global'], format: ['camelCase', 'UPPER_CASE'] },
  { selector: 'variable', format: ['camelCase'] },
  { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
  { selector: 'typeLike', format: ['PascalCase'] },
  { selector: 'enumMember', format: ['PascalCase'] },
  { selector: 'import', format: ['camelCase', 'PascalCase'] },
  { selector: 'objectLiteralProperty', format: null },
  { selector: 'typeProperty', format: ['camelCase'] },
];

/**
 * TSDoc requirements: every exported declaration is documented, plus every
 * non-trivial inner function (enforced through the same rule on declarations).
 */
const JSDOC_RULES = {
  'jsdoc/require-jsdoc': [
    'error',
    {
      // Internal declarations are documented too, not only the exported ones.
      publicOnly: false,
      require: {
        ClassDeclaration: true,
        ClassExpression: true,
        FunctionDeclaration: true,
        MethodDefinition: true,
        // Inline callbacks are not declarations, so they are exempt. A named
        // arrow bound to a variable is a declaration and is required below.
        ArrowFunctionExpression: false,
        FunctionExpression: false,
      },
      contexts: [
        'TSInterfaceDeclaration',
        'TSTypeAliasDeclaration',
        'TSEnumDeclaration',
        'TSDeclareFunction',
        'VariableDeclarator > ArrowFunctionExpression',
      ],
      enableFixer: false,
    },
  ],
  'jsdoc/require-description': ['error', { checkConstructors: false }],
  // Destructured fields are not documented one by one: a props object is
  // described by the TSDoc of its own interface, right next to each field.
  'jsdoc/require-param': ['error', { checkDestructured: false }],
  'jsdoc/check-param-names': ['error', { checkDestructured: false }],
  'jsdoc/require-param-description': 'error',
  'jsdoc/require-returns': 'error',
  'jsdoc/require-returns-description': 'error',
  'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
};

export default defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '**/dist/**',
    '**/coverage/**',
    '**/mfe-smells-report/**',
    'docs/results/**',
    // Mini stores the analyzer tests read as data; some are invalid on purpose.
    'packages/analyzer/test/projects/**',
    'pnpm-lock.yaml',
  ]),

  // Plain JavaScript: configuration files only, so type aware linting is off.
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
    rules: SIZE_AND_COMPLEXITY_RULES,
  },

  // TypeScript everywhere in the repository.
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      jsdoc.configs['flat/recommended-typescript-error'],
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      ...SIZE_AND_COMPLEXITY_RULES,
      ...JSDOC_RULES,
      '@typescript-eslint/naming-convention': NAMING_CONVENTION_RULE,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: false, allowTypedFunctionExpressions: true },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
    },
  },

  // The command line entry points and the evaluation script report to the
  // terminal, which is their only output channel.
  {
    files: ['packages/analyzer/src/cli/**/*.ts', 'evaluation/src/**/*.ts'],
    rules: {
      'no-console': 'off',
    },
  },

  // ts-morph builds its node classes from mixins (`class X extends XBase`, where
  // the base is an intersection of constructors), so this rule cannot follow a
  // node back to the `Node` class and flags every type guard call as unsafe.
  {
    files: [
      'packages/analyzer/src/config-literals.ts',
      'packages/analyzer/src/config-reader.ts',
      'packages/analyzer/src/import-scanner.ts',
    ],
    rules: {
      '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
    },
  },

  // React rules apply only to the example stores.
  {
    files: ['fixtures/**/*.{ts,tsx}'],
    extends: [
      eslintReact.configs['recommended-typescript'],
      // The top level presets of this plugin are still eslintrc shaped, so the
      // flat variant is the one that works with a flat config.
      reactHooks.configs.flat['recommended-latest'],
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      // Components are PascalCase, which the repository wide default would reject.
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
        // Booleans keep the intent prefix even inside the example stores.
        {
          selector: 'variable',
          types: ['boolean'],
          format: ['PascalCase'],
          prefix: ['is', 'has', 'should'],
        },
        { selector: 'variable', format: ['camelCase', 'PascalCase', 'UPPER_CASE'] },
        // Components are declared as PascalCase functions.
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
        { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
        { selector: 'typeLike', format: ['PascalCase'] },
        { selector: 'objectLiteralProperty', format: null },
        { selector: 'import', format: ['camelCase', 'PascalCase'] },
      ],
    },
  },

  // Tests may use helper functions longer than production code.
  {
    files: ['**/*.{test,spec}.{ts,tsx}'],
    rules: {
      'max-lines-per-function': 'off',
      'max-lines': 'off',
      'jsdoc/require-jsdoc': 'off',
    },
  },

  // Prettier owns formatting, so every stylistic rule that could conflict is disabled last.
  prettierConfig,
]);
