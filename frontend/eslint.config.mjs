import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// frontend/node_modules carries its own stale copies of several eslint
// packages (transitive deps of gatsby's bundled eslint@7). Resolve against
// the repo root's node_modules instead, so this config always uses the
// versions declared in the root package.json.
const require = createRequire(path.join(__dirname, '..', 'package.json'));

const js = require('@eslint/js');
const globals = require('globals');
const { defineConfig, globalIgnores } = require('@eslint/config-helpers');
const react = require('eslint-plugin-react');
const reactHooks = require('eslint-plugin-react-hooks');
const jest = require('eslint-plugin-jest');

export default defineConfig([
  globalIgnores(['logs','*.log','npm-debug.log*','yarn-debug.log*','yarn-error.log*','pids','*.pid','*.seed','*.pid.lock','lib-cov','coverage','.nyc_output','.grunt','bower_components','.lock-wscript','build/Release','node_modules/','jspm_packages/','typings/','.npm','.eslintcache','.node_repl_history','*.tgz','.env*','.cache/','public','.DS_Store','yarn-error.log','.pnp/','.pnp.js','.yarn-integrity','public/']),
  {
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
