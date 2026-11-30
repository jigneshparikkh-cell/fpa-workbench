import js from "@eslint/js";
import globals from "globals";

export default [
  {ignores: ["dist/**", "node_modules/**"]},
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: {ecmaVersion: 2024, sourceType: "module", globals: {...globals.browser, ...globals.node}},
    rules: {
      // Catch the mistakes that break the site: unknown names and imports.
      "no-undef": "error",
      "no-import-assign": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error"
    }
  }
];
