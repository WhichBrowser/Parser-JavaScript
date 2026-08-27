const { defineConfig } = require('eslint/config');
const js = require('@eslint/js');
const tseslint = require('typescript-eslint');
const prettierRecommended = require('eslint-plugin-prettier/recommended');
const globals = require('globals');

/* eslint-config-google (github.com/google/eslint-config-google) is archived and its last
 * release predates flat config; these are the rules it added on top of eslint:recommended
 * that still apply once eslint-plugin-prettier/recommended has turned off every formatting
 * rule, kept here directly so the project doesn't depend on an unmaintained package. */
const codeQualityRules = {
  'guard-for-in': 2,
  'no-caller': 2,
  'no-extend-native': 2,
  'no-extra-bind': 2,
  'no-invalid-this': 2,
  'no-multi-str': 2,
  'no-new-wrappers': 2,
  'no-throw-literal': 2,
  'no-with': 2,
  'prefer-promise-reject-errors': 2,
  'no-unused-vars': [2, { args: 'none' }],
  camelcase: [2, { properties: 'never' }],
  'new-cap': 2,
  'no-array-constructor': 2,
  'no-new-object': 2,
  'one-var': [2, { var: 'never', let: 'never', const: 'never' }],
  'spaced-comment': [2, 'always'],
  'no-new-symbol': 2,
  'no-var': 2,
  'prefer-const': [2, { destructuring: 'all' }],
  'prefer-rest-params': 2,
  'prefer-spread': 2,
};

/* @typescript-eslint doesn't support TypeScript 7 (the project's real compiler, used for
 * `npm run build`/`typecheck` via the `typescript7` alias) yet — its `typescript` peer range is
 * `>=4.8.4 <6.1.0`. Per the TS team's own side-by-side guidance
 * (https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0),
 * a plain `typescript@6` install satisfies that peer purely for linting; it never touches the
 * actual build. Non-type-checked `recommended` only, to avoid entangling two compiler versions. */
module.exports = defineConfig([
  // which-browser.d.ts (hand-written, superseded by a generated dist/Parser.d.ts once the TS
  // port lands) and any future dist/**/*.d.ts build output are not source to lint.
  { ignores: ['**/*.d.ts'] },
  js.configs.recommended,
  {
    rules: codeQualityRules,
  },
  prettierRecommended,
  {
    languageOptions: {
      ecmaVersion: 6,
      sourceType: 'commonjs',
      globals: Object.assign({}, globals.node, globals.es2015),
    },
    rules: {
      'no-control-regex': 0,
      'no-console': 'warn',
      // The codebase's idiom is `let match; if ((match = re.exec(ua))) {...}` repeated many
      // times in the same function to probe a UA string against a sequence of patterns.
      'no-useless-assignment': 0,
    },
  },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
    rules: {
      // This project intentionally uses TS's CommonJS-flavored `export =` / `import X =
      // require(...)` throughout — it's what makes cross-file types work while still compiling
      // to the exact plain `require()`/`module.exports` output the codebase already has.
      '@typescript-eslint/no-require-imports': 0,
      // The codebase idiom `condition && doSomething()` used as a statement (also present
      // throughout the pre-existing .js, e.g. bin/update-*.js) — same spirit as no-useless-assignment.
      '@typescript-eslint/no-unused-expressions': 0,
      // strict is intentionally off for this first-pass port (see tsconfig.json); a handful of
      // genuinely dynamic options bags use `any` on purpose. Revisit alongside a future `strict:
      // true` tightening pass, not now.
      '@typescript-eslint/no-explicit-any': 0,
    },
  },
]);
