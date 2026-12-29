import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
  { ignores: ["build/", "coverage/"] },
  js.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    // Without eslint-plugin-react, core ESLint cannot see that <Foo /> uses Foo.
    rules: { "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z]" }] }
  }
];
