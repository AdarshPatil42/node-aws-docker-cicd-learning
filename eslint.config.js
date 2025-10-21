const eslintPluginPrettier = require('eslint-plugin-prettier');
const eslintPluginSonarjs = require('eslint-plugin-sonarjs');

module.exports = [
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'script',
      globals: {
        process: 'readonly',
        __dirname: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'readonly',
      },
    },
    plugins: {
      prettier: eslintPluginPrettier,
      sonarjs: eslintPluginSonarjs,
    },
    rules: {
      // 'prettier/prettier': 'error',
      'prettier/prettier': ['warn', { endOfLine: 'auto' }],
      ...eslintPluginSonarjs.configs.recommended.rules,
      'sonarjs/cognitive-complexity': ['error', 15],
    },
  },
];
