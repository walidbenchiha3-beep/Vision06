const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
module.exports = defineConfig([
  expoConfig,
  { ignores: ["dist/*", "node_modules/*"] },
  // Règle propre au HTML : React Native affiche les apostrophes françaises telles quelles.
  { rules: { "react/no-unescaped-entities": "off" } },
]);
