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
  globalIgnores([".envrc","*.zip","logs","*.log","npm-debug.log*","yarn-debug.log*","yarn-error.log*","lerna-debug.log*","report.[0-9]*.[0-9]*.[0-9]*.[0-9]*.json","pids","*.pid","*.seed","*.pid.lock","lib-cov","coverage","*.lcov",".nyc_output",".grunt","bower_components",".lock-wscript","build/Release","node_modules/","jspm_packages/","typings/","*.tsbuildinfo",".npm",".eslintcache",".rpt2_cache/",".rts2_cache_cjs/",".rts2_cache_es/",".rts2_cache_umd/",".node_repl_history","*.tgz",".yarn-integrity",".env",".env.test",".cache",".next",".nuxt","dist",".cache/",".vuepress/dist",".serverless/",".fusebox/",".dynamodb/",".tern-port",'jest.config.js','.eslintrc.js']),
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
      "import/no-namespace": 0,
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
      semi: ['error', 'always'],
      "no-unused-vars": ["error", {"caughtErrors":"none","argsIgnorePattern":"'next'"}],
      "no-constant-binary-expression": 'off',
      "no-empty-static-block": 'off',
      "no-new-native-nonconstructor": 'off',
      "no-unused-private-class-members": 'off'
    },
  }
]);
