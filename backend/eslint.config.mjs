import js from '@eslint/js';
import path from "path";
import { fileURLToPath } from "url";
import babelParser from "@babel/eslint-parser";
import globals from "globals";
import { defineConfig, globalIgnores } from "@eslint/config-helpers";
import { FlatCompat } from "@eslint/eslintrc";
import js from '@eslint/js';
import { fixupConfigRules } from "@eslint/compat";
import n from "eslint-plugin-n"

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

  const compatWithRecommended = new FlatCompat({
    baseDirectory: __dirname,
    recommendedConfig: js.configs.recommended,
  });
export default defineConfig([
  globalIgnores(['.eslintrc.js']),
  {
    plugins: { n },
    extends: fixupConfigRules(compatWithRecommended.extends(
      js.configs.recommended,
      "n/recommended-module",
      "plugin:jest/recommended"
    )),
    languageOptions: {
      globals: {
        ...globals.es2021,
        ...globals.node,
        ...globals["'jest/globals'"]
      },
      parser: babelParser,
      parserOptions: {
        ecmaVersion: 12,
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
      "no-console": 1,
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
      semi: ['error', 'always'],
      "no-unused-vars": ["error", {"caughtErrors":"none","argsIgnorePattern":"'next'"}],
      "no-constant-binary-expression": 'off',
      "no-empty-static-block": 'off',
      "no-new-native-nonconstructor": 'off',
      "no-unused-private-class-members": 'off'
    },
  }
]);
