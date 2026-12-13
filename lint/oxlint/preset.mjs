// Magik preset for oxlint (oxlint.config.ts). Plain objects, no import of "oxlint" needed.
//
//   // oxlint.config.ts in the consuming project (oxlint.config.mts when package.json has no
//   // "type": "module": Node then warns that the .ts file's module type is not specified)
//   import { defineConfig } from 'oxlint';
//   import magik from 'magik-design-system/oxlint';          // or: import { agent } from …
//   export default defineConfig({ extends: [magik], options: { reportUnusedDisableDirectives: 'error' } });
//
// Without a JS config: copy lint/oxlint/oxlintrc.example.json to .oxlintrc.json (a snapshot).
//
// The rules below come on top of oxlint's defaults: the `correctness` category stays on (at warn)
// for every plugin listed in `plugins`, so rules such as jsx-a11y/prefer-tag-over-role also run.
// The agent variant sets denyWarnings, so those warnings fail the agent run too.
//
// The plugin is loaded by package specifier: oxlint refuses relative plugin paths in a config that
// is pulled in through `extends`. `magikOxlint({ pluginPath })` builds the same preset around an
// absolute path, for runs inside this repository before the package exports exist.
//
// `options` and `plugins` set here DO apply through `extends` (checked with oxlint 1.97: an
// unused directive was reported at the preset's severity, and not at all without the option),
// although the oxlint types say "only supported in the root configuration file". Repeating
// `options: { reportUnusedDisableDirectives: 'error' }` in your root config costs nothing.
import { fileURLToPath } from 'node:url';
import { getData } from '../data.mjs';
import { ICON_IMPORT_MESSAGE, ICON_IMPORT_PATTERNS, MAGIK_LEVELS, raise } from '../levels.mjs';
import { rules as pluginRules } from '../eslint-plugin/index.mjs';

export const PLUGIN_SPECIFIER = 'magik-design-system/eslint-plugin';
export const PLUGIN_PATH = fileURLToPath(new URL('../eslint-plugin/index.mjs', import.meta.url));

/** Native react + jsx-a11y rules: accessibility first (docs/guidelines.md: a11y outranks every other rule). */
const NATIVE = {
  // React correctness that also shows up as broken UI
  'react/jsx-key': 'error',
  'react/jsx-no-duplicate-props': 'error',
  'react/no-unknown-property': 'error', // class=, stroke-width= …: the class and the style silently do not apply
  'react/style-prop-object': 'error', // style="color:red" in JSX: React drops it
  'react/void-dom-elements-no-children': 'error',
  'react/jsx-no-target-blank': 'error',
  'react/rules-of-hooks': 'error',
  'react/exhaustive-deps': 'warn',
  // Accessibility (Fixed > Accessibility)
  'jsx-a11y/alt-text': 'error',
  'jsx-a11y/anchor-has-content': 'error',
  'jsx-a11y/anchor-is-valid': 'error',
  'jsx-a11y/aria-props': 'error',
  'jsx-a11y/aria-proptypes': 'error',
  'jsx-a11y/aria-role': 'error',
  'jsx-a11y/aria-unsupported-elements': 'error',
  'jsx-a11y/role-has-required-aria-props': 'error',
  'jsx-a11y/role-supports-aria-props': 'error',
  'jsx-a11y/no-aria-hidden-on-focusable': 'error',
  'jsx-a11y/click-events-have-key-events': 'error', // "works from the keyboard"
  'jsx-a11y/no-static-element-interactions': 'error',
  'jsx-a11y/interactive-supports-focus': 'error',
  'jsx-a11y/label-has-associated-control': 'error',
  'jsx-a11y/heading-has-content': 'error',
  'jsx-a11y/iframe-has-title': 'error',
  'jsx-a11y/img-redundant-alt': 'error',
  'jsx-a11y/html-has-lang': 'error',
  'jsx-a11y/lang': 'error',
  'jsx-a11y/tabindex-no-positive': 'error',
  'jsx-a11y/no-distracting-elements': 'error', // <marquee>, <blink>: "looping decorative animation"
  'jsx-a11y/no-redundant-roles': 'warn',
  'jsx-a11y/no-autofocus': 'warn',
};

/**
 * Build the preset.
 * @param {{ pluginPath?: string, strict?: boolean }} [opt]
 *   pluginPath  absolute path of lint/eslint-plugin/index.mjs (default: the package specifier)
 *   strict      the `agent` variant: every warning becomes an error
 */
export function magikOxlint({ pluginPath, strict = false } = {}) {
  const data = getData();
  const rules = {};
  for (const [id, level] of Object.entries(MAGIK_LEVELS)) if (id in pluginRules) rules[`magik/${id}`] = raise(level, strict);
  for (const [id, level] of Object.entries(NATIVE)) rules[id] = raise(level, strict);

  // Native rules where they add something the magik rules do not:
  // icon packages are an import, not markup; no magik rule sees imports.
  rules['no-restricted-imports'] = [raise('warn', strict), { patterns: [{ group: ICON_IMPORT_PATTERNS, message: ICON_IMPORT_MESSAGE }] }];
  // switching the type checker off is a disable too: @ts-ignore / @ts-nocheck never, @ts-expect-error with a reason
  rules['typescript/ban-ts-comment'] = ['error', { 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false, 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 10 }];
  // a `style` prop on a Magik component restyles it from outside (Replace, do not layer); layout
  // belongs on a wrapper of yours. Component names come from the package data.
  const components = [...data.componentNames].sort();
  if (components.length) {
    rules['react/forbid-component-props'] = [
      raise('warn', strict),
      {
        forbid: [
          {
            propName: 'style',
            disallowedFor: components,
            message: 'Do not restyle a Magik component inline. Put layout (margin, grid placement, width) on a wrapper element of yours; every look the component supports is a prop.',
          },
        ],
      },
    ];
  }

  return {
    plugins: ['react', 'jsx-a11y', 'typescript', 'unicorn', 'oxc'],
    jsPlugins: [{ name: 'magik', specifier: pluginPath ?? PLUGIN_SPECIFIER }],
    // honoured through `extends` too (oxlint 1.97, verified); see the header
    options: { reportUnusedDisableDirectives: 'error', ...(strict ? { denyWarnings: true } : {}) },
    rules,
  };
}

/** The standard preset: design rules at error, heuristics (one-primary-action, no-emoji-icon) at warn. */
const magik = magikOxlint();
export default magik;

/** The agent-loop preset: everything at error, no warnings. */
export const agent = magikOxlint({ strict: true });
