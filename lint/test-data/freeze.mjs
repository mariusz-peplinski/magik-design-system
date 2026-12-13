#!/usr/bin/env node
// Writes the frozen, manifest-shaped dataset the lint tests and fixtures run against
// (MAGIK_LINT_DATA=lint/test-data). Frozen on purpose: the package's components, classes and
// tokens change while the linters are developed, and a test must not change its answer with them.
// Re-run after a real token or class change:  node lint/test-data/freeze.mjs
//
// tokens.json  = copy of tokens/tokens.json
// classes.json = every mg-* class in css/*.css
// components.json = the hand table below, with each component's classes taken from the CSS by
//                   BEM block (the shape the manifest build is expected to produce).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');

const classes = new Set();
for (const f of fs.readdirSync(path.join(root, 'css'))) {
  if (!f.endsWith('.css')) continue;
  const css = fs.readFileSync(path.join(root, 'css', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/\.(mg(?:-[a-z0-9_-]+)?)(?![\w-])/gi)) classes.add(m[1].toLowerCase());
}
const sorted = [...classes].sort();

// name, BEM blocks it renders (root first), raw elements it replaces
const TABLE = [
  ['Button', ['mg-btn'], ['button']],
  ['Menu', ['mg-menu'], []],
  ['MenuItem', ['mg-menu__item'], []],
  ['MenuSeparator', ['mg-menu__sep'], []],
  ['Spinner', ['mg-spinner'], []],
  ['Dialog', ['mg-dialog'], ['dialog']],
  ['Input', ['mg-input'], ['input', 'input[type=text]', 'input[type=email]', 'input[type=password]', 'input[type=number]', 'input[type=search]']],
  ['Textarea', ['mg-input--textarea'], ['textarea']],
  ['Select', ['mg-select'], ['select']],
  ['Table', ['mg-table', 'mg-table-wrap', 'mg-table-empty'], ['table']],
  ['Disclosure', ['mg-disclosure'], ['details']],
  ['Checkbox', ['mg-check'], ['input[type=checkbox]']],
  ['Radio', ['mg-radio'], ['input[type=radio]']],
  ['Range', ['mg-range'], ['input[type=range]']],
  ['Progress', ['mg-progress'], ['progress']],
  ['Kbd', ['mg-kbd'], ['kbd']],
  ['Tag', ['mg-tag'], []],
  ['Status', ['mg-status'], []],
  ['Card', ['mg-card'], []],
];

const components = TABLE.map(([name, blocks, replaces]) => {
  const own = [];
  for (const b of blocks) {
    if (b.includes('__') || b.includes('--')) { if (classes.has(b)) own.push(b); continue; }
    for (const c of sorted) if (c === b || c.startsWith(`${b}__`) || c.startsWith(`${b}--`)) own.push(c);
  }
  // a block element class (mg-menu__item) belongs to its own component, not to the block's root
  const claimedElsewhere = (c) => TABLE.some(([n, bl]) => n !== name && bl.some((x) => (x.includes('__') || x.includes('--')) && (c === x || c.startsWith(`${x}--`))));
  const mine = own.filter((c) => blocks.includes(c) || !claimedElsewhere(c));
  return {
    name,
    import: `import { ${name} } from 'magik-design-system/react';`,
    renders: { rootClass: blocks[0] },
    classes: mine,
    // same record shape as manifest/components.json
    replaces: replaces.map((element) => ({ selector: `${element}.${blocks[0]}`, element, className: blocks[0], component: name })),
  };
});

const owner = new Map();
for (const c of components) for (const k of c.classes) owner.set(k, c.name);
const classRecords = sorted.map((name) => ({ name, block: name.replace(/(__|--).*$/, ''), owner: owner.get(name) ?? null, usedBy: owner.has(name) ? [owner.get(name)] : [] }));

fs.writeFileSync(path.join(here, 'classes.json'), JSON.stringify({ $comment: 'Frozen by lint/test-data/freeze.mjs, same shape as manifest/classes.json', classes: classRecords }, null, 1) + '\n');
fs.copyFileSync(path.join(root, 'tokens', 'tokens.json'), path.join(here, 'tokens.json'));
// component parameters (non-token --mg-* custom properties the CSS reads)
const tokenNames = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(here, 'tokens.json'), 'utf8')).constant ?? {}));
for (const t of Object.values(JSON.parse(fs.readFileSync(path.join(here, 'tokens.json'), 'utf8')).theme ?? {})) Object.keys(t).forEach((k) => tokenNames.add(k));
const internal = new Set();
for (const f of fs.readdirSync(path.join(root, 'css'))) {
  if (!f.endsWith('.css')) continue;
  const css = fs.readFileSync(path.join(root, 'css', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/--(mg-[\w-]*[a-z0-9])\b/gi)) if (!tokenNames.has(m[1]) && !tokenNames.has(`--${m[1]}`)) internal.add(m[1]);
}
fs.writeFileSync(path.join(here, 'internal-props.json'), JSON.stringify({ $comment: 'Frozen by lint/test-data/freeze.mjs: non-token --mg-* properties read by css/*.css', props: [...internal].sort() }, null, 1) + '\n');
fs.writeFileSync(path.join(here, 'components.json'), JSON.stringify({ $comment: 'Frozen by lint/test-data/freeze.mjs (hand table, classes from css/ by block), same shape as manifest/components.json', components }, null, 1) + '\n');
console.log(`froze ${sorted.length} classes, ${components.length} components, tokens.json`);
