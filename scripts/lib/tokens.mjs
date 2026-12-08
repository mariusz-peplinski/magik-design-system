// Magik Design System: read css/tokens.css the way a browser would, for the build scripts.
// Supports exactly what tokens.css uses: rule blocks of custom properties, selector lists of
// :root / [attr] / [attr="v"] / :not(...) compounds joined by descendant combinators,
// var() with fallbacks, and color-mix(in oklab, A p%, B p%).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mixOklab, over, parseHex, toHex } from './color.mjs';

export const TOKENS_PATH = fileURLToPath(new URL('../../css/tokens.css', import.meta.url));

export function readTokensCss(path = TOKENS_PATH) {
  return readFileSync(path, 'utf8');
}

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

function splitTop(str, sep) {
  const out = [];
  let depth = 0, quote = null, cur = '';
  for (const ch of str) {
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === sep && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

export function parseRules(css) {
  const text = stripComments(css);
  const rules = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m, order = 0;
  while ((m = re.exec(text))) {
    const selectors = splitTop(m[1].trim(), ',');
    const decls = [];
    for (const d of splitTop(m[2], ';')) {
      const i = d.indexOf(':');
      if (i < 0) continue;
      const name = d.slice(0, i).trim();
      if (!name.startsWith('--')) throw new Error('tokens.css may only contain custom properties, found: ' + name);
      decls.push({ name, value: d.slice(i + 1).trim() });
    }
    rules.push({ selectors, decls, order: order++ });
  }
  return rules;
}

// ---- selector matching on a chain of elements [html, child, grandchild...] ----
function parseCompound(src) {
  const parts = [];
  let i = 0;
  while (i < src.length) {
    if (src.startsWith(':root', i)) { parts.push({ type: 'root' }); i += 5; continue; }
    if (src.startsWith(':not(', i)) {
      let depth = 1, j = i + 5;
      while (depth && j < src.length) { if (src[j] === '(') depth++; if (src[j] === ')') depth--; j++; }
      parts.push({ type: 'not', inner: parseCompound(src.slice(i + 5, j - 1)) });
      i = j; continue;
    }
    if (src[i] === '[') {
      const j = src.indexOf(']', i);
      const body = src.slice(i + 1, j);
      const eq = body.indexOf('=');
      parts.push(eq < 0
        ? { type: 'attr', name: body.trim() }
        : { type: 'attr', name: body.slice(0, eq).trim(), value: body.slice(eq + 1).trim().replace(/^["']|["']$/g, '') });
      i = j + 1; continue;
    }
    throw new Error('Unsupported selector syntax in tokens.css: ' + src);
  }
  return parts;
}
const specOf = (parts) => parts.reduce((n, p) => n + (p.type === 'not' ? specOf(p.inner) : 1), 0);
function compoundMatches(parts, el, isRoot) {
  return parts.every((p) => {
    if (p.type === 'root') return isRoot;
    if (p.type === 'not') return !compoundMatches(p.inner, el, isRoot);
    if (!(p.name in el)) return false;
    return p.value === undefined || el[p.name] === p.value;
  });
}
function selectorMatches(sel, chain, idx) {
  const compounds = sel.split(/\s+/).map(parseCompound);
  let k = compounds.length - 1;
  if (!compoundMatches(compounds[k], chain[idx], idx === 0)) return false;
  let i = idx - 1;
  for (k = k - 1; k >= 0; k--) {
    while (i >= 0 && !compoundMatches(compounds[k], chain[i], i === 0)) i--;
    if (i < 0) return false;
    i--;
  }
  return true;
}
const selectorSpec = (sel) => sel.split(/\s+/).map(parseCompound).reduce((n, c) => n + specOf(c), 0);

// ---- value resolution ----
function substituteVars(value, props, seen = new Set()) {
  let out = '', i = 0;
  while (i < value.length) {
    const at = value.indexOf('var(', i);
    if (at < 0) { out += value.slice(i); break; }
    out += value.slice(i, at);
    let depth = 1, j = at + 4;
    while (depth && j < value.length) { if (value[j] === '(') depth++; if (value[j] === ')') depth--; j++; }
    const inner = value.slice(at + 4, j - 1);
    const comma = splitTop(inner, ',');
    const name = comma[0].trim();
    const fallback = inner.includes(',') ? inner.slice(inner.indexOf(',') + 1).trim() : null;
    if (seen.has(name)) throw new Error('Cycle in custom property ' + name);
    if (props[name] !== undefined) out += substituteVars(props[name], props, new Set([...seen, name]));
    else if (fallback !== null) out += substituteVars(fallback, props, seen);
    else throw new Error('Undefined custom property ' + name);
    i = j;
  }
  return out;
}

function evalColorMix(value) {
  let guard = 0;
  while (value.includes('color-mix(') && guard++ < 50) {
    // innermost first
    const at = value.lastIndexOf('color-mix(');
    let depth = 1, j = at + 10;
    while (depth && j < value.length) { if (value[j] === '(') depth++; if (value[j] === ')') depth--; j++; }
    const args = splitTop(value.slice(at + 10, j - 1), ',');
    if (!/^in\s+oklab$/.test(args[0])) return value; // other spaces: leave as an expression
    const parse = (s) => {
      const m = s.match(/^(\S+)(?:\s+([\d.]+)%)?$/);
      if (!m) throw new Error('Bad color-mix argument: ' + s);
      return { c: m[1], p: m[2] === undefined ? null : Number(m[2]) / 100 };
    };
    const a = parse(args[1]), b = parse(args[2]);
    if (a.c !== 'transparent') toHex(parseHex(a.c));
    if (b.c !== 'transparent') toHex(parseHex(b.c));
    value = value.slice(0, at) + mixOklab(a.c, a.p, b.c, b.p) + value.slice(j);
  }
  return value;
}

/** Computed custom properties of the last element in `chain`.
 *  chain: array of attribute maps, chain[0] is <html>, e.g. [{ 'data-theme': 'light' }]. */
export function compute(rules, chain) {
  let inherited = {};
  for (let idx = 0; idx < chain.length; idx++) {
    const matched = [];
    for (const r of rules) {
      let best = -1;
      for (const s of r.selectors) if (selectorMatches(s, chain, idx)) best = Math.max(best, selectorSpec(s));
      if (best >= 0) matched.push({ r, spec: best });
    }
    matched.sort((a, b) => a.spec - b.spec || a.r.order - b.r.order);
    const declared = {};
    for (const { r } of matched) for (const d of r.decls) declared[d.name] = d.value;
    const env = { ...inherited, ...declared };
    const computed = { ...inherited };
    for (const name of Object.keys(declared)) computed[name] = substituteVars(declared[name], env, new Set([name]));
    inherited = computed;
  }
  return inherited;
}

/** Resolve a computed raw value to a hex colour (or leave non-colour values untouched). */
export function resolveColor(raw) {
  const v = evalColorMix(raw.trim());
  return /^#[0-9a-f]{3,8}$/i.test(v) ? v.toLowerCase() : v;
}

/** Every background text can land on in one theme set, translucent states composited over
 *  their layer. `soft` (a --mg-*-soft token name) adds that tint over each layer, for text
 *  that sits on its own soft background (status hover, destructive button hover). */
export function textSurfaces(s, soft) {
  const out = {};
  for (const k of ['bg', 'surface', 'surface-2', 'paper', 'frame', 'panel', 'raised', 'selected', 'surface-3']) out[k] = s['--mg-' + k];
  for (const k of ['frame', 'panel', 'raised', 'selected']) out['hover∘' + k] = over(s['--mg-hover'], s['--mg-' + k]);
  if (soft) for (const k of ['bg', 'frame', 'panel', 'raised']) out['soft∘' + k] = over(s[soft], s['--mg-' + k]);
  return out;
}

export const STATES = {
  'dark-cool': [{}],
  'light-cool': [{ 'data-theme': 'light' }],
  'dark-warm': [{ 'data-mg-temp': 'warm' }],
  'light-warm': [{ 'data-theme': 'light', 'data-mg-temp': 'warm' }],
};

export function themeSets(css = readTokensCss()) {
  const rules = parseRules(css);
  const sets = {};
  for (const [name, chain] of Object.entries(STATES)) {
    const raw = compute(rules, chain);
    const resolved = {};
    for (const [k, v] of Object.entries(raw)) resolved[k] = resolveColor(v);
    sets[name] = resolved;
  }
  return { rules, sets };
}
