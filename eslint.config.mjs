import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';

/**
 * All workspace packages except contracts.
 *
 * Each of these is only allowed to import from `contracts` (and itself via
 * relative imports).  Cross-package imports among them are forbidden by the
 * `import/no-restricted-paths` zones below.
 */
const nonContractPackages = [
  'databoard',
  'dingtalk-approval',
  'dingtalk-bot',
  'dingtalk-org',
  'git-adapter',
  'patrol',
  'policy',
  'report',
  'review',
  'shadow',
];

export default tseslint.config(
  // ---- base recommended sets ------------------------------------------------
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettierConfig,

  // ---- global rules & settings ----------------------------------------------
  {
    plugins: {
      import: importPlugin,
    },

    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.base.json',
        },
        node: true,
      },
    },

    rules: {
      /**
       * Architecture guard: packages/* can only import from contracts.
       *
       * Zone 1 – contracts is a leaf: it cannot import from ANY packages/*.
       * Zone 2 – every other package can only import from contracts (and
       *          itself via relative imports — the `from` glob intentionally
       *          excludes the package itself so self-imports don't trigger).
       */
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            // contracts — leaf node, cannot depend on any other package
            {
              target: './packages/contracts/**',
              from: './packages/*/**',
              except: ['./packages/contracts/**'],
              message: 'contracts is a leaf package and must not import from any other package',
            },

            // Non-contracts packages — each can import contracts but NOT
            // any other non-contracts package.  Self-relative imports are
            // naturally allowed because the `from` glob below only lists
            // *other* non-contracts packages.
            ...nonContractPackages.map((pkg) => {
              const otherPkgs = nonContractPackages.filter((p) => p !== pkg);
              return {
                target: `./packages/${pkg}/**`,
                from: `./packages/{${otherPkgs.join(',')}}/**`,
                message: `packages/${pkg} can only import from contracts — cross-package imports are forbidden`,
              };
            }),
          ],
        },
      ],
    },
  },

  // ---- TypeScript-specific overrides ----------------------------------------
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },

  // ---- Relaxed rules for config / script files ------------------------------
  {
    files: ['**/*.config.{ts,mjs,js}', '**/scripts/**', '**/vitest.workspace.ts'],
    rules: {
      'import/no-restricted-paths': 'off',
    },
  },
);
