import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'

/**
 * Flat config. Targets:
 *  - TypeScript correctness (typescript-eslint recommended)
 *  - React hooks dep arrays (critical for Pixi useCallback draws)
 *  - Vite HMR boundary (react-refresh)
 *
 * Intentionally narrow. Add stylistic or a11y plugins only if a real problem
 * surfaces; broad rule packs generate noise on a small scaffold.
 */
export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'v0-source', '.agents', '.claude'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
)
