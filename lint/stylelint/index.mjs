// Magik stylelint config for a consumer's own CSS.
//
//   // stylelint.config.mjs
//   import magik from 'magik-design-system/stylelint';
//   export default magik;                 // or: export default { ...magik, rules: { ...magik.rules, … } }
//
// Plugins are passed as objects (no path resolution from the consumer's cwd). Every Magik rule has
// `reportDisables: true`: a `stylelint-disable` comment for it is itself an error, so the rules
// cannot be switched off inline. Needless, description-less and unscoped disables are errors too.
//
// Not covered: CSS inside HTML/JSX (`<style>`, `style=""`): stylelint needs a custom syntax for
// that (postcss-html), which this package does not ship. Inline styles in JSX are covered by the
// ESLint/oxlint rules; plain .html files are not linted.

import { plugins, ruleNames } from './plugin.mjs';

const strict = [true, { reportDisables: true }];

/** @type {import('stylelint').Config} */
const config = {
  plugins,
  reportNeedlessDisables: true,
  reportInvalidScopeDisables: true,
  reportDescriptionlessDisables: true,
  reportUnscopedDisables: true,
  rules: Object.fromEntries(ruleNames.map((r) => [r, strict])),
};

export { plugins, ruleNames };
export default config;
