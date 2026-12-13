// eslint-plugin-magik: one ESM plugin on the plain ESLint rule API. The same file runs as an oxlint
// JS plugin (`jsPlugins`) and as an ESLint 10 flat-config plugin. Rule ids are stable; the list
// with the guideline each one enforces is lint/rules.json.
import fs from 'node:fs';
import { PACKAGE_ROOT } from '../data.mjs';
import noAccentMisuse from './rules/no-accent-misuse.mjs';
import noEmojiIcon from './rules/no-emoji-icon.mjs';
import noForbiddenStyle from './rules/no-forbidden-style.mjs';
import noMgClass from './rules/no-mg-class.mjs';
import noRawColor from './rules/no-raw-color.mjs';
import noUnknownToken from './rules/no-unknown-token.mjs';
import onePrimaryAction from './rules/one-primary-action.mjs';
import preferComponent from './rules/prefer-component.mjs';

export const rules = {
  'no-raw-color': noRawColor,
  'no-unknown-token': noUnknownToken,
  'no-mg-class': noMgClass,
  'prefer-component': preferComponent,
  'no-forbidden-style': noForbiddenStyle,
  'one-primary-action': onePrimaryAction,
  'no-accent-misuse': noAccentMisuse,
  'no-emoji-icon': noEmojiIcon,
};

let version = '0.0.0';
try {
  version = JSON.parse(fs.readFileSync(`${PACKAGE_ROOT}/package.json`, 'utf8')).version ?? version;
} catch {
  // a copy of the plugin without its package.json still works
}

const plugin = {
  meta: { name: 'eslint-plugin-magik', version },
  rules,
};

export default plugin;
