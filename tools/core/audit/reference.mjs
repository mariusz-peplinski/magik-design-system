// The reference set of the audit: every value the design system's own pages render, per theme and
// property group, plus the token values (manifest/computed.json, built by tools/build/computed.mjs).
// Component CSS mixes colours with color-mix() that are not tokens themselves; whatever the design
// system renders is, by definition, allowed, so the set is measured rather than derived.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonicalColor, canonicalizeColorsIn } from './color.mjs';

/** Watched property -> reference group. Colour properties share one set: any Magik colour may
 * serve any colour role as far as the audit can tell (the linters check the role). */
export const GROUP = {
  color: 'color',
  'background-color': 'color',
  'border-color': 'color',
  'outline-color': 'color',
  'text-decoration-color': 'color',
  'caret-color': 'color',
  fill: 'color',
  stroke: 'color',
  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-weight': 'fontWeight',
  'line-height': 'lineHeight',
  'letter-spacing': 'letterSpacing',
  'border-radius': 'radius',
  'box-shadow': 'boxShadow',
  'text-shadow': 'textShadow',
  'background-image': 'backgroundImage',
  'backdrop-filter': 'backdropFilter',
  filter: 'filter',
};

export const GROUPS = ['color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'radius', 'boxShadow', 'textShadow', 'backgroundImage', 'backdropFilter', 'filter'];

/** A computed value in the form it is compared and reported in. */
export function normalize(prop, raw) {
  const group = GROUP[prop];
  const v = String(raw).trim();
  if (group === 'color') return canonicalColor(v);
  if (group === 'boxShadow' || group === 'textShadow' || group === 'backgroundImage' || group === 'backdropFilter' || group === 'filter') return canonicalizeColorsIn(v);
  return v;
}

/** The layers of a background-image (top-level commas only). */
export function layers(value) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** none / url / gradient / other, for one background layer. */
export const layerKind = (layer) => (layer === 'none' ? 'none' : /^url\(/.test(layer) ? 'url' : /gradient\(/.test(layer) ? 'gradient' : 'other');

/** First family of a font stack, unquoted and lower-cased. */
export const primaryFamily = (stack) => String(stack).split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase();

// numbers ascending; words such as 'normal' after them, alphabetically
const asNumber = (x) => (Number.isFinite(parseFloat(x)) ? parseFloat(x) : Infinity);
const byNumber = (a, b) => asNumber(a) - asNumber(b) || (a < b ? -1 : a > b ? 1 : 0);
const SORT = { fontSize: byNumber, fontWeight: byNumber, lineHeight: byNumber, letterSpacing: byNumber, radius: byNumber };

/** An accumulator for the reference build. */
export function createAccumulator() {
  return { themes: new Map(), classes: new Set(), fonts: new Set() };
}

/**
 * Add one page's collection (in one theme) to the accumulator.
 * @param {ReturnType<typeof createAccumulator>} acc
 * @param {string} theme
 * @param {import('./collect.mjs').Collection} collection
 * @param {Set<string>} knownClasses classes.json names
 */
export function accumulate(acc, theme, collection, knownClasses) {
  if (!acc.themes.has(theme)) acc.themes.set(theme, { sets: Object.fromEntries(GROUPS.map((g) => [g, new Set()])), rawHost: new Map() });
  const t = acc.themes.get(theme);
  for (const g of collection.values) {
    const group = GROUP[g.prop];
    if (!group) continue;
    const v = normalize(g.prop, g.raw);
    if (v === 'transparent') continue;
    if (group === 'backgroundImage') for (const l of layers(v)) t.sets.backgroundImage.add(l);
    else t.sets[group].add(v);
  }
  for (const r of collection.raw) {
    if (!t.rawHost.has(r.tag)) t.rawHost.set(r.tag, new Set());
    for (const c of r.context) t.rawHost.get(r.tag).add(c);
  }
  for (const c of collection.classes) if (!knownClasses.has(c.name)) acc.classes.add(c.name);
  for (const f of collection.fonts) if (f.status === 'loaded') acc.fonts.add(f.family);
}

/** Lower and upper bound of a fluid size token's clamp(), in px. */
export function fluidRanges(data) {
  const out = [];
  for (const t of data.tokens()) {
    const css = t.css?.[Object.keys(t.css ?? {})[0]];
    const m = css && /^clamp\(\s*([\d.]+)px\s*,.*,\s*([\d.]+)px\s*\)$/.exec(css);
    if (m && t.group.startsWith('typography')) out.push({ token: t.name, min: Number(m[1]), max: Number(m[2]) });
  }
  return out.sort((a, b) => a.token.localeCompare(b.token));
}

/**
 * The reference as written to manifest/computed.json: sorted, deterministic, token values added.
 * @param {ReturnType<typeof createAccumulator>} acc
 * @param {import('../data.mjs').Data} data
 * @param {{ pages: string[], viewports: string[], states?: string[] }} source
 */
export function finishReference(acc, data, source) {
  const pkg = data.pkg();
  const tokens = data.tokens();
  const themes = {};
  for (const theme of data.themes()) {
    const t = acc.themes.get(theme) ?? { sets: Object.fromEntries(GROUPS.map((g) => [g, new Set()])), rawHost: new Map() };
    const s = t.sets;
    for (const tok of tokens) {
      const v = tok.values[theme];
      if (v === undefined) continue;
      if (tok.type === 'color') s.color.add(canonicalColor(v));
      else if (tok.type === 'fontFamily') s.fontFamily.add(v);
      else if (tok.type === 'fontWeight') s.fontWeight.add(String(v));
      else if (tok.group === 'shape.radius') s.radius.add(v);
      else if (tok.group === 'typography.text' || (tok.group === 'typography.ascii' && tok.name.includes('size'))) s.fontSize.add(v);
      else if (tok.group === 'typography.tracking') s.letterSpacing.add(v);
    }
    s.color.delete('transparent');
    const out = {};
    for (const g of GROUPS) out[g] = [...s[g]].sort(SORT[g] ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    out.rawHost = Object.fromEntries([...t.rawHost.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([tag, ctx]) => [tag, [...ctx].sort()]));
    themes[theme] = out;
  }
  const families = new Set(acc.fonts);
  for (const tok of tokens.filter((x) => x.type === 'fontFamily')) {
    const v = tok.values[Object.keys(tok.values)[0]];
    // the bundled faces are the quoted names at the front of each stack
    for (const f of v.split(',')) {
      const name = f.trim();
      if (!/^["']/.test(name)) break;
      families.add(name.replace(/^["']|["']$/g, ''));
      break;
    }
  }
  return {
    schemaVersion: 1,
    package: { name: pkg.name, version: pkg.version },
    $description:
      'What the design system itself renders, per theme and property group: the reference set of `magik audit`. Measured from its own pages by tools/build/computed.mjs (computed styles of every rendered element and pseudo-element, JavaScript on, reduced motion), plus the token values of manifest/tokens.json. Colours are sRGB hex (#rrggbbaa with alpha); line-height is a ratio to the font size and letter-spacing is in em. Generated; do not edit.',
    source: { pages: source.pages, viewports: source.viewports, states: source.states ?? [], themes: data.themes() },
    fonts: [...families].sort(),
    fluidFontSizes: fluidRanges(data),
    classes: [...acc.classes].sort(),
    themes,
  };
}

/** manifest/computed.json of a package, or null. */
export function readReference(data) {
  const file = join(data.dir, 'computed.json');
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}
