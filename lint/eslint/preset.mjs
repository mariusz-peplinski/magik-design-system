// Magik preset for ESLint 10 (flat config): the documented fallback for projects without oxlint,
// and the canary that the plugin still runs on the reference ESLint API.
//
//   // eslint.config.js in the consuming project
//   import magik from 'magik-design-system/eslint';           // or: import { agent } from …
//   export default [...magik];
//
// .ts/.tsx need the typescript-eslint parser (optional peer dependency). Without it the preset
// lints only .js/.jsx/.mjs/.cjs, with ESLint's own parser and JSX on.
//
// The `agent` variant raises every warning to an error and sets `noInlineConfig`, so inline
// disable comments do nothing in the agent loop (ESLint reports them instead).
// oxlint has no equivalent switch; lint/scan-disables.mjs covers it there.
import magik from '../eslint-plugin/index.mjs';
import { ICON_IMPORT_MESSAGE, ICON_IMPORT_PATTERNS, MAGIK_LEVELS, raise } from '../levels.mjs';

let tsParser = null;
let tsPlugin = null;
try {
  const tseslint = await import('typescript-eslint');
  tsParser = tseslint.parser;
  tsPlugin = tseslint.plugin;
} catch {
  try {
    tsParser = (await import('@typescript-eslint/parser')).default;
  } catch {
    tsParser = null;
  }
}

/** Switching the type checker off is a disable too (same rule natively in oxlint: typescript/ban-ts-comment). */
export const BAN_TS_COMMENT = { 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false, 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 10 };

const JS = ['**/*.{js,jsx,mjs,cjs}'];
const TS = ['**/*.{ts,tsx,mts,cts}'];

/**
 * @param {{ strict?: boolean }} [opt] strict: the agent variant
 * @returns {import('eslint').Linter.Config[]}
 */
export function magikEslint({ strict = false } = {}) {
  const rules = {};
  for (const [id, level] of Object.entries(MAGIK_LEVELS)) if (id in magik.rules) rules[`magik/${id}`] = raise(level, strict);
  rules['no-restricted-imports'] = [raise('warn', strict), { patterns: [{ group: ICON_IMPORT_PATTERNS, message: ICON_IMPORT_MESSAGE }] }];

  const linterOptions = { reportUnusedDisableDirectives: 'error', ...(strict ? { noInlineConfig: true } : {}) };
  const configs = [
    {
      name: strict ? 'magik/agent/js' : 'magik/js',
      files: JS,
      languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
      linterOptions,
      plugins: { magik },
      rules,
    },
  ];
  if (tsParser) {
    configs.push({
      name: strict ? 'magik/agent/ts' : 'magik/ts',
      files: TS,
      languageOptions: { parser: tsParser, sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
      linterOptions,
      // ban-ts-comment under a namespace of its own: registering '@typescript-eslint' here would
      // clash ("Cannot redefine plugin") with a project whose own typescript-eslint is another copy
      plugins: { magik, ...(tsPlugin ? { 'magik-ts': { meta: { name: 'magik-ts' }, rules: { 'ban-ts-comment': tsPlugin.rules['ban-ts-comment'] } } } : {}) },
      rules: { ...rules, ...(tsPlugin ? { 'magik-ts/ban-ts-comment': ['error', BAN_TS_COMMENT] } : {}) },
    });
  }
  return configs;
}

/** The standard preset. */
const preset = magikEslint();
export default preset;

/** The agent-loop preset: everything at error, inline `eslint-disable` comments ignored. */
export const agent = magikEslint({ strict: true });

/** Whether .ts/.tsx files are covered (typescript-eslint found). */
export const coversTypeScript = Boolean(tsParser);
