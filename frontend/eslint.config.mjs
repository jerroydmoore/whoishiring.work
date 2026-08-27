import js from '@eslint/js';
import path from "path";
import { fileURLToPath } from "url";
import babelParser from "@babel/eslint-parser";
import globals from "globals";
import { defineConfig, globalIgnores } from "@eslint/config-helpers";
import { FlatCompat } from "@eslint/eslintrc";
import js from '@eslint/js';
import { fixupConfigRules } from "@eslint/compat";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

  const compatWithRecommended = new FlatCompat({
    baseDirectory: __dirname,
    recommendedConfig: js.configs.recommended,
  });
export default defineConfig([
  globalIgnores(["logs","*.log","npm-debug.log*","yarn-debug.log*","yarn-error.log*","pids","*.pid","*.seed","*.pid.lock","lib-cov","coverage",".nyc_output",".grunt","bower_components",".lock-wscript","build/Release","node_modules/","jspm_packages/","typings/",".npm",".eslintcache",".node_repl_history","*.tgz",".env*",".cache/","public",".DS_Store","yarn-error.log",".pnp/",".pnp.js",".yarn-integrity",'public/']),
  {
    extends: fixupConfigRules(compatWithRecommended.extends(
      js.configs.recommended,
      "plugin:react/recommended",
      "plugin:jest/recommended"
    )),
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals["'jest/globals'"]
      },
      sourceType: 'module',
      parser: babelParser,
      parserOptions: {
        ecmaVersion: 12,
        ecmaFeatures: {
      jsx: true,
    },
        requireConfigFile: false,
        babelOptions: {
      presets: ['@babel/preset-react'],
    }
      }
    },
    rules: {
      "import/no-commonjs": 0,
      "import/no-nodejs-modules": 0,
      indent: ['error', 2, { SwitchCase: 1 }],
      "no-console": 0,
      "no-process-exit": 0,
      "no-unused-expressions": 0,
      "object-shorthand": 0,
      "prefer-arrow-callback": [
      'error',
      {
        allowNamedFunctions: true,
      },
    ],
      quotes: ['error', 'single'],
      "react-hooks/rules-of-hooks": 'error',
      "react-hooks/exhaustive-deps": 'warn',
      semi: ['error', 'always'],
      "react/prop-types": 'off',
      "no-unused-vars": ["error", {"caughtErrors":"none","argsIgnorePattern":"'next'"}],
      "no-constant-binary-expression": 'off',
      "no-empty-static-block": 'off',
      "no-new-native-nonconstructor": 'off',
      "no-unused-private-class-members": 'off'
    },
  }
]);
