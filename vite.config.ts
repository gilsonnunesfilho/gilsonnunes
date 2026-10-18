import { defineConfig } from 'vite-plus'

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  lint: {
    jsPlugins: [
      { name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
      { name: 'react-hooks-js', specifier: 'eslint-plugin-react-hooks' },
    ],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      // React Compiler diagnostics: a violation means the component is
      // silently skipped by the compiler, so fail instead of warn.
      'react-hooks-js/rules-of-hooks': 'error',
      'react-hooks-js/exhaustive-deps': 'error',
      'react-hooks-js/unsupported-syntax': 'error',
      'react-hooks-js/immutability': 'error',
      'react-hooks-js/purity': 'error',
      'react-hooks-js/refs': 'error',
      'react-hooks-js/set-state-in-render': 'error',
      'react-hooks-js/set-state-in-effect': 'error',
      'react-hooks-js/preserve-manual-memoization': 'error',
      'react-hooks-js/incompatible-library': 'error',
      'react-hooks-js/static-components': 'error',
      'react-hooks-js/component-hook-factories': 'error',
      'react-hooks-js/globals': 'error',
      'react-hooks-js/error-boundaries': 'error',
      'react-hooks-js/use-memo': 'error',
    },
    options: { typeAware: true, typeCheck: true },
  },
  fmt: {
    endOfLine: 'lf',
    useTabs: false,
    tabWidth: 2,
    printWidth: 80,
    semi: false,
    singleQuote: true,
    trailingComma: 'all',
    bracketSameLine: true,
    sortPackageJson: false,
    sortTailwindcss: true,
    ignorePatterns: [],
  },
})
