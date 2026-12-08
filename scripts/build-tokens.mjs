#!/usr/bin/env node
// Magik Design System: generate tokens/tokens.json from css/tokens.css.
//   node scripts/build-tokens.mjs
// Applies the stylesheet's cascade to <html> in the four theme states, resolves var() and
// color-mix(in oklab, …) to hex (#rrggbbaa when translucent) and writes:
//   constant  tokens with the same value in every theme
//   theme     per theme, the tokens that differ
//   source    the expression each token is declared with (first declaration)
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readTokensCss, STATES, themeSets } from './lib/tokens.mjs';

const OUT = fileURLToPath(new URL('../tokens/tokens.json', import.meta.url));
const css = readTokensCss();
const { rules, sets } = themeSets(css);

const names = [...new Set(Object.values(sets).flatMap((s) => Object.keys(s)))];
const themes = Object.keys(sets);
const constant = {};
const theme = Object.fromEntries(themes.map((t) => [t, {}]));
for (const n of names) {
  const values = themes.map((t) => sets[t][n]);
  const key = n.replace(/^--/, '');
  if (values.every((v) => v === values[0])) constant[key] = values[0];
  else themes.forEach((t, i) => { theme[t][key] = values[i]; });
}
const source = {};
for (const r of rules) for (const d of r.decls) {
  const key = d.name.replace(/^--/, '');
  if (!(key in source)) source[key] = d.value;
}

const doc = {
  $description: 'Magik Design System tokens. Generated from css/tokens.css by scripts/build-tokens.mjs; do not edit by hand.',
  themes: Object.fromEntries(Object.entries(STATES).map(([t, chain]) => [t, {
    html: Object.keys(chain[0]).length ? Object.entries(chain[0]).map(([k, v]) => `${k}="${v}"`).join(' ') : '(no attributes, default)',
  }])),
  constant,
  theme,
  source,
};
mkdirSync(fileURLToPath(new URL('../tokens/', import.meta.url)), { recursive: true });
writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
console.log(`wrote ${OUT}: ${Object.keys(constant).length} constant, ${Object.keys(theme[themes[0]]).length} per-theme tokens × ${themes.length} themes`);
