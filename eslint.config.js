const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  globalIgnores(['dist/*', 'android/*', 'ios/*', '.expo/*']),
  expoConfig,
  { rules: { 'import/no-named-as-default-member': 'off' } }, // axios.create, axios.isCancel…
  {
    files: ['**/__tests__/**'],
    languageOptions: { globals: require('globals').jest },
  },
]);
