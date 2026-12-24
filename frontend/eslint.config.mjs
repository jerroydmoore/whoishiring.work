// These packages are installed at the root of the repo.
import js from '@eslint/js';
import globals from 'globals';
import { defineConfig, globalIgnores } from '@eslint/config-helpers';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jest from 'eslint-plugin-jest';

export default defineConfig([
  globalIgnores(['logs','*.log','npm-debug.log*','yarn-debug.log*','yarn-error.log*','pids','*.pid','*.seed','*.pid.lock','lib-cov','coverage','.nyc_output','.grunt','bower_components','.lock-wscript','build/Release','node_modules/','jspm_packages/','typings/','.npm','.eslintcache','.node_repl_history','*.tgz','.env*','dist/','.DS_Store','yarn-error.log','.pnp/','.pnp.js','.yarn-integrity']),
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [
      js.configs.recommended,
      react.configs.flat.recommended,
      reactHooks.configs.flat.recommended,
      jest.configs['flat/recommended'],
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals['\'jest/globals\'']
      },
      sourceType: 'module',
      parserOptions: {
        ecmaVersion: 12,
        ecmaFeatures: {
          jsx: true,
        },
      }
    },
    rules: {
      'import/no-commonjs': 0,
      'import/no-nodejs-modules': 0,
      indent: ['error', 2, { SwitchCase: 1 }],
      'no-console': 0,
      'no-process-exit': 0,
      'no-unused-expressions': 0,
      'object-shorthand': 0,
      'prefer-arrow-callback': [
        'error',
        {
          allowNamedFunctions: true,
        },
      ],
      quotes: ['error', 'single'],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      semi: ['error', 'always'],
      'react/prop-types': 'off',
      'no-unused-vars': ['error', {'caughtErrors':'none','argsIgnorePattern':'\'next\''}],
      'no-constant-binary-expression': 'off',
      'no-empty-static-block': 'off',
      'no-new-native-nonconstructor': 'off',
      'no-unused-private-class-members': 'off'
    },
  }
]);
