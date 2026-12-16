// Magik Design System: read the DTCG 2025.10 token source (tokens/src) and turn it into CSS.
// No dependencies. Shared by scripts/tokens-build.mjs, tokens-derive.mjs and tokens-verify.mjs.
//
// What it implements, and nothing more (anything else in the source is an error, not ignored):
//   Resolver module: version "2025.10", sets and modifiers whose sources are relative file $refs,
//     same-document "#/sets/<name>" refs inside modifier contexts, inline token objects,
//     resolutionOrder of "#/sets/…" / "#/modifiers/…" refs, input validation with defaults,
//     later-wins merging, alias resolution after merging.
//   Format module: groups with inherited $type, tokens with $value / $type / $description /
//     $extensions / $deprecated, whole-value curly-brace aliases "{group.token}" with type checks
//     and cycle detection, and the typography composite, whose members are aliases or literals.
//     Not used here and refused: $ref, $extends, $root, the other composite types.
//
// Token path -> CSS custom property: drop the first path segment (the category: color, role,
// typography, spacing, shape, size, motion, layer) and join the rest with "-" after "--mg-":
//   color.surface-2 -> --mg-surface-2, typography.text.display -> --mg-text-display,
//   spacing.space.fine.6 -> --mg-space-fine-6, role.code-bg -> --mg-code-bg.
//
// Our $extensions live under the key NS ("magik-design-system"):
//   css      on a token: the CSS value to emit instead of $value, with {group.token} references
//            (turned into var(--mg-…)). Used for what DTCG cannot express: color-mix(), clamp(), em.
//            $value then holds the same thing as a literal, for every non-CSS consumer.
//   derive   on a token: scripts/tokens-derive.mjs computes its $value ("accent-ramp", "text",
//            "mix"; a "mix" with "of" stores the literal of another token's css in one theme).
//   private  on a group: primitives that are never emitted (the temperature greys).
//   cssScheme on the theme modifier: the --mg-scheme property, which carries the context name.
//   styles   on the typography group: the .mg-text-* type styles, for exports.
//   letterSpacing  on a typography token: the CSS letter-spacing that goes with it, one reference
//            to a number token in em ("{typography.tracking.title}") or "0". The font shorthand the
//            token emits cannot carry letter-spacing; $value.letterSpacing holds the same spacing
//            in the unit of the $value size, and resolve() fails when the two disagree.
//
// A typography token emits the font shorthand of its members, each a var() of the token it
// references: var(--mg-weight-regular) var(--mg-text-title) / var(--mg-leading-title) var(--mg-font-sans).
import { readFileSync } from 'node:fs';
import { dirname, relative, resolve as resolvePath, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const NS = 'magik-design-system';
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const SRC_DIR = resolvePath(ROOT, 'tokens', 'src');
export const RESOLVER_PATH = resolvePath(SRC_DIR, 'magik.resolver.json');
export const DIST_DIR = resolvePath(ROOT, 'tokens', 'dist');

const TYPES = new Set(['color', 'dimension', 'fontFamily', 'fontWeight', 'duration', 'cubicBezier', 'number', 'typography']);
/** The members of a typography value and the token types each may hold (DTCG 2025.10; a line
 *  height may also be a dimension, as Terrazzo accepts). The first type is the type of a literal. */
export const TYPOGRAPHY_MEMBERS = {
  fontFamily: ['fontFamily'],
  fontSize: ['dimension'],
  fontWeight: ['fontWeight'],
  letterSpacing: ['dimension'],
  lineHeight: ['number', 'dimension'],
};
const ALIAS_RE = /^\{([^{}]+)\}$/;
const REF_RE = /\{([^{}\s]+)\}/g;
const toPosix = (p) => p.split(sep).join('/');

// ---------------------------------------------------------------- loading

/** Load the resolver document and every source file it references (relative paths only). */
export function loadModel(resolverPath = RESOLVER_PATH) {
  const doc = JSON.parse(readFileSync(resolverPath, 'utf8'));
  const base = dirname(resolverPath);
  if (doc.version !== '2025.10') throw new Error(`resolver: version must be "2025.10", got ${JSON.stringify(doc.version)}`);
  if (!Array.isArray(doc.resolutionOrder)) throw new Error('resolver: resolutionOrder is required');
  const files = new Map();
  const readSource = (ref) => {
    if (typeof ref !== 'string' || /^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.includes('#')) throw new Error(`resolver: only relative file $refs are supported, got ${ref}`);
    const abs = resolvePath(base, ref);
    if (!files.has(abs)) files.set(abs, { file: toPosix(relative(ROOT, abs)), doc: JSON.parse(readFileSync(abs, 'utf8')) });
    return files.get(abs);
  };
  const sources = (list, where) => {
    if (!Array.isArray(list)) throw new Error(`resolver: ${where} must be an array of sources`);
    return list.flatMap((s, i) => {
      if (s && typeof s === 'object' && typeof s.$ref === 'string') {
        if (Object.keys(s).length > 1) throw new Error(`resolver: ${where}[${i}]: $ref with local overrides is not supported`);
        if (s.$ref.startsWith('#/sets/')) {
          const name = decodePointer(s.$ref.slice(7));
          if (!doc.sets?.[name]) throw new Error(`resolver: ${where}[${i}]: no set ${name}`);
          return sources(doc.sets[name].sources, `sets.${name}.sources`);
        }
        if (s.$ref.startsWith('#')) throw new Error(`resolver: ${where}[${i}]: ${s.$ref} cannot be a source`);
        return [readSource(s.$ref)];
      }
      if (s && typeof s === 'object') return [{ file: `${toPosix(relative(ROOT, resolverPath))} (${where}[${i}])`, doc: s }];
      throw new Error(`resolver: ${where}[${i}] is not a source`);
    });
  };
  const sets = {};
  for (const [name, set] of Object.entries(doc.sets || {})) sets[name] = sources(set.sources, `sets.${name}.sources`);
  const modifiers = {};
  for (const [name, mod] of Object.entries(doc.modifiers || {})) {
    const ctx = Object.keys(mod.contexts || {});
    if (ctx.length < 2) throw new Error(`resolver: modifier ${name} needs at least two contexts`);
    if (mod.default !== undefined && !ctx.includes(mod.default)) throw new Error(`resolver: modifier ${name}: default ${mod.default} is not a context`);
    modifiers[name] = { default: mod.default, contexts: Object.fromEntries(ctx.map((c) => [c, sources(mod.contexts[c], `modifiers.${name}.contexts.${c}`)])), extensions: mod.$extensions?.[NS] || {} };
  }
  const order = doc.resolutionOrder.map((item, i) => {
    const m = typeof item?.$ref === 'string' && item.$ref.match(/^#\/(sets|modifiers)\/(.+)$/);
    if (!m) throw new Error(`resolver: resolutionOrder[${i}]: only "#/sets/…" and "#/modifiers/…" references are supported`);
    const kind = m[1] === 'sets' ? 'set' : 'modifier';
    const name = decodePointer(m[2]);
    if (!(kind === 'set' ? sets : modifiers)[name]) throw new Error(`resolver: resolutionOrder[${i}]: no ${kind} ${name}`);
    return { kind, name };
  });
  return { doc, path: resolverPath, sets, modifiers, order, files: [...files.values()] };
}

const decodePointer = (s) => s.replace(/~1/g, '/').replace(/~0/g, '~');

/** Every token of one source document, in document order, with $type inherited from groups. */
export function flatten(source) {
  const out = [];
  const walk = (node, path, type, priv) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) {
        if (!['$type', '$description', '$extensions', '$deprecated', '$schema'].includes(key)) throw new Error(`${source.file}: ${path.join('.') || '(root)'}: ${key} is not supported by tokens-build`);
        if (key === '$schema' && path.length) throw new Error(`${source.file}: $schema only at the root`);
        continue;
      }
      if (/[{}.]/.test(key)) throw new Error(`${source.file}: invalid name ${JSON.stringify(key)} (no {, } or .)`);
      if (!child || typeof child !== 'object' || Array.isArray(child)) throw new Error(`${source.file}: ${[...path, key].join('.')} is neither a token nor a group`);
      const p = [...path, key];
      if ('$value' in child) {
        for (const k of Object.keys(child)) if (!['$value', '$type', '$description', '$extensions', '$deprecated'].includes(k)) throw new Error(`${source.file}: ${p.join('.')}: ${k} not allowed in a token`);
        const t = child.$type ?? type;
        if (t !== undefined && !TYPES.has(t)) throw new Error(`${source.file}: ${p.join('.')}: $type ${t} is not supported`);
        out.push({ id: p.join('.'), path: p, $type: t, $value: child.$value, $description: child.$description, $extensions: child.$extensions, private: priv, file: source.file, raw: child });
      } else {
        if (child.$type !== undefined && !TYPES.has(child.$type)) throw new Error(`${source.file}: ${p.join('.')}: $type ${child.$type} is not supported`);
        walk(child, p, child.$type ?? type, priv || child.$extensions?.[NS]?.private === true);
      }
    }
  };
  walk(source.doc, [], source.doc.$type, false);
  return out;
}

// ---------------------------------------------------------------- resolving

/** "dark-cool" for { theme: 'dark', temperature: 'cool' }: the theme names of tokens/tokens.json. */
export function permutationId(input) {
  return `${input.theme}-${input.temperature}`;
}

/** Every input, the first modifier outermost. With modifiers [temperature, theme] that is
 *  dark-cool, light-cool, dark-warm, light-warm: the order of today's theme blocks. */
export function permutations(model) {
  let list = [{}];
  for (const [n, mod] of Object.entries(model.modifiers)) {
    list = list.flatMap((inp) => Object.keys(mod.contexts).map((c) => ({ ...inp, [n]: c })));
  }
  return list;
}

export function validateInput(model, input = {}) {
  const out = {};
  for (const k of Object.keys(input)) if (!(k in model.modifiers)) throw new Error(`input: unknown modifier ${k}`);
  for (const [name, mod] of Object.entries(model.modifiers)) {
    const v = input[name] ?? mod.default;
    if (v === undefined) throw new Error(`input: modifier ${name} has no default and no value`);
    if (typeof v !== 'string' || !(v in mod.contexts)) throw new Error(`input: ${name}=${v} is not one of ${Object.keys(mod.contexts).join(', ')}`);
    out[name] = v;
  }
  return out;
}

/** Merge the sources for one input (later wins) and resolve aliases. */
export function resolve(model, input) {
  const inp = validateInput(model, input);
  const tokens = new Map();
  const declared = []; // [{ item, context, file, ids }] in resolution order
  for (const item of model.order) {
    const ctx = item.kind === 'modifier' ? inp[item.name] : undefined;
    const srcs = item.kind === 'set' ? model.sets[item.name] : model.modifiers[item.name].contexts[ctx];
    for (const s of srcs) {
      const ids = [];
      for (const t of flatten(s)) {
        tokens.set(t.id, { ...t, from: { kind: item.kind, name: item.name, context: ctx } });
        ids.push(t.id);
      }
      declared.push({ kind: item.kind, name: item.name, context: ctx, file: s.file, ids });
    }
  }
  // aliases: follow the chain, check cycles and types
  for (const t of tokens.values()) {
    const chain = [];
    let cur = t;
    while (typeof cur.$value === 'string' && ALIAS_RE.test(cur.$value)) {
      const target = cur.$value.match(ALIAS_RE)[1];
      if (chain.includes(target) || target === t.id) throw new Error(`${t.file}: ${t.id}: alias cycle through ${target}`);
      const next = tokens.get(target);
      if (!next) throw new Error(`${t.file}: ${cur.id}: alias to missing token {${target}}`);
      chain.push(target);
      cur = next;
    }
    t.aliasChain = chain;
    t.resolved = cur.$value;
    t.aliasTarget = cur;
    if (t.$type === undefined) t.$type = cur.$type;
    if (t.$type === undefined) throw new Error(`${t.file}: ${t.id}: no $type`);
    if (cur.$type !== undefined && cur.$type !== t.$type) throw new Error(`${t.file}: ${t.id}: $type ${t.$type} aliases ${cur.id} of $type ${cur.$type}`);
    if (t.$type !== 'typography') checkValue(t, t.resolved);
  }
  // composites: their members alias tokens resolved above (a composite aliasing a composite takes its members)
  for (const t of tokens.values()) if (t.$type === 'typography' && t === t.aliasTarget) resolveTypography(t, tokens);
  for (const t of tokens.values()) {
    if (t.$type !== 'typography' || t === t.aliasTarget) continue;
    t.members = t.aliasTarget.members;
    t.resolved = t.aliasTarget.resolved;
  }
  return { input: inp, id: permutationId(inp), tokens, declared };
}

/** Resolve the members of a typography token: t.members[key] = { ref, chain, $type, value }, and
 *  t.resolved = the value with every member a literal. */
function resolveTypography(t, tokens) {
  const v = t.$value;
  const bad = (msg) => { throw new Error(`${t.file}: ${t.id}: ${msg}`); };
  if (!v || typeof v !== 'object' || Array.isArray(v)) bad(`expected a typography object: ${JSON.stringify(v)}`);
  const keys = Object.keys(v);
  for (const k of keys) if (!(k in TYPOGRAPHY_MEMBERS)) bad(`typography member ${k} is not supported`);
  for (const k of Object.keys(TYPOGRAPHY_MEMBERS)) if (!keys.includes(k)) bad(`typography member ${k} is missing`);
  t.members = {};
  t.resolved = {};
  for (const [k, allowed] of Object.entries(TYPOGRAPHY_MEMBERS)) {
    const m = v[k];
    if (typeof m === 'string' && ALIAS_RE.test(m)) {
      const id = m.match(ALIAS_RE)[1];
      const target = tokens.get(id);
      if (!target) bad(`${k} aliases missing token {${id}}`);
      if (target.$type === 'typography') bad(`${k} aliases the composite {${id}}`);
      if (!allowed.includes(target.$type)) bad(`${k} aliases {${id}} of $type ${target.$type}; expected ${allowed.join(' or ')}`);
      t.members[k] = { ref: id, chain: [id, ...target.aliasChain], $type: target.$type, value: target.resolved };
    } else {
      const type = k === 'lineHeight' && typeof m === 'number' ? 'number' : allowed[0];
      checkValue({ ...t, id: `${t.id}.${k}`, $type: type }, m);
      t.members[k] = { ref: undefined, chain: [], $type: type, value: m };
    }
    t.resolved[k] = t.members[k].value;
  }
  const ext = t.$extensions?.[NS]?.letterSpacing;
  if (ext !== undefined) {
    const size = t.resolved.fontSize;
    let em;
    if (ext === '0') em = 0;
    else {
      const id = typeof ext === 'string' && ext.match(ALIAS_RE)?.[1];
      const target = id && tokens.get(id);
      if (!target || target.$type !== 'number') bad(`letterSpacing extension ${JSON.stringify(ext)}: expected "0" or one reference to a number token`);
      em = target.resolved;
    }
    const want = { value: Math.round(em * size.value * 1e4) / 1e4 || 0, unit: size.unit };
    const got = t.resolved.letterSpacing;
    if (got.value !== want.value || got.unit !== want.unit) bad(`$value.letterSpacing is ${got.value}${got.unit}; ${ext} at ${size.value}${size.unit} is ${want.value}${want.unit}`);
  }
}

function checkValue(t, v) {
  const bad = (msg) => { throw new Error(`${t.file}: ${t.id}: ${msg}: ${JSON.stringify(v)}`); };
  switch (t.$type) {
    case 'color': {
      if (!v || v.colorSpace !== 'srgb' || !Array.isArray(v.components) || v.components.length !== 3 || v.components.some((c) => typeof c !== 'number' || c < 0 || c > 1)) bad('expected an srgb color object');
      if (v.alpha !== undefined && (typeof v.alpha !== 'number' || v.alpha < 0 || v.alpha > 1)) bad('alpha must be 0..1');
      if (v.hex !== undefined && v.hex !== colorHex({ ...v, alpha: 1 })) bad(`hex ${v.hex} does not match the components (${colorHex({ ...v, alpha: 1 })})`);
      break;
    }
    case 'dimension': if (!v || typeof v.value !== 'number' || !['px', 'rem'].includes(v.unit)) bad('expected { value, unit: px|rem }'); break;
    case 'duration': if (!v || typeof v.value !== 'number' || !['ms', 's'].includes(v.unit)) bad('expected { value, unit: ms|s }'); break;
    case 'number': if (typeof v !== 'number') bad('expected a number'); break;
    case 'fontWeight': if (!(typeof v === 'number' && v >= 1 && v <= 1000)) bad('expected a number 1..1000'); break;
    case 'fontFamily': if (!(typeof v === 'string' || (Array.isArray(v) && v.length && v.every((s) => typeof s === 'string')))) bad('expected a string or an array of strings'); break;
    case 'cubicBezier': if (!(Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === 'number') && v[0] >= 0 && v[0] <= 1 && v[2] >= 0 && v[2] <= 1)) bad('expected [x1, y1, x2, y2], x in 0..1'); break;
    default: bad('unsupported type');
  }
}

// ---------------------------------------------------------------- values

/** srgb color object -> #rrggbb, or #rrggbbaa when translucent (same rounding as scripts/lib/color.mjs). */
export function colorHex(v) {
  const c = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0');
  const a = v.alpha ?? 1;
  return '#' + v.components.map(c).join('') + (a < 0.9995 ? c(a) : '');
}

/** #rrggbb[aa] -> srgb color object; components rounded to 4 decimals (enough for 8-bit), hex kept. */
export function hexColor(hex, alpha) {
  const h = hex.replace(/^#/, '').toLowerCase();
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/.test(h)) throw new Error('Not a hex colour: ' + hex);
  const n = (i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 1e4) / 1e4;
  const a = alpha ?? (h.length === 8 ? Math.round((parseInt(h.slice(6), 16) / 255) * 1e4) / 1e4 : 1);
  const out = { colorSpace: 'srgb', components: [n(0), n(2), n(4)] };
  if (a !== 1) out.alpha = a;
  out.hex = '#' + h.slice(0, 6);
  return out;
}

const fmtNum = (n) => String(n);
const fmtBezierNum = (n) => String(n).replace(/^(-?)0\./, '$1.'); // house style: cubic-bezier(.45, 0, .25, 1)
const quoteFamily = (f) => (/^-?[A-Za-z_][A-Za-z0-9_-]*$/.test(f) ? f : `"${f.replace(/"/g, '\\"')}"`);

/** A literal DTCG value as CSS text. */
export function literalCss(type, v) {
  switch (type) {
    case 'color': return colorHex(v);
    case 'dimension': case 'duration': return fmtNum(v.value) + v.unit;
    case 'number': case 'fontWeight': return fmtNum(v);
    case 'fontFamily': return (Array.isArray(v) ? v : [v]).map(quoteFamily).join(', ');
    case 'cubicBezier': return `cubic-bezier(${v.map(fmtBezierNum).join(', ')})`;
    case 'typography': {
      // a line height is a number or a dimension (in the source); the font shorthand takes both
      const lh = typeof v.lineHeight === 'number' ? fmtNum(v.lineHeight) : literalCss('dimension', v.lineHeight);
      return `${fmtNum(v.fontWeight)} ${literalCss('dimension', v.fontSize)} / ${lh} ${literalCss('fontFamily', v.fontFamily)}`;
    }
    default: throw new Error('unsupported type ' + type);
  }
}

export const cssName = (id) => '--mg-' + id.split('.').slice(1).join('-');
export const isEmitted = (t) => !t.private;

/** The CSS value of a token in one resolved permutation: its css extension, a var() to the first
 *  emitted token on its alias chain, or the literal. */
export function tokenCss(t, set) {
  const ext = t.$extensions?.[NS]?.css;
  if (ext !== undefined) {
    return ext.replace(REF_RE, (m, ref) => {
      const target = set.tokens.get(ref);
      if (!target) throw new Error(`${t.file}: ${t.id}: css references missing token {${ref}}`);
      if (!isEmitted(target)) throw new Error(`${t.file}: ${t.id}: css references private token {${ref}}`);
      return `var(${cssName(ref)})`;
    });
  }
  for (const id of t.aliasChain) {
    const target = set.tokens.get(id);
    if (isEmitted(target)) return `var(${cssName(id)})`;
    if (target.$extensions?.[NS]?.css !== undefined) return tokenCss(target, set);
  }
  if (t.$type === 'typography') {
    const css = (k) => memberCss(t.members[k], set);
    return `${css('fontWeight')} ${css('fontSize')} / ${css('lineHeight')} ${css('fontFamily')}`;
  }
  return literalCss(t.$type, t.resolved);
}

/** The CSS of one typography member: a var() to the first emitted token it aliases, else its literal. */
function memberCss(m, set) {
  for (const id of m.chain) {
    const target = set.tokens.get(id);
    if (isEmitted(target)) return `var(${cssName(id)})`;
    if (target.$extensions?.[NS]?.css !== undefined) return tokenCss(target, set);
  }
  return literalCss(m.$type, m.value);
}

/** The CSS letter-spacing that goes with a typography token (its letterSpacing extension, with
 *  references as var()), or its $value letter-spacing when it has none. */
export function letterSpacingCss(t, set) {
  const ext = t.$extensions?.[NS]?.letterSpacing;
  if (ext === undefined) return literalCss('dimension', t.resolved.letterSpacing);
  return ext.replace(REF_RE, (m, ref) => {
    if (!set.tokens.get(ref)) throw new Error(`${t.file}: ${t.id}: letterSpacing references missing token {${ref}}`);
    return `var(${cssName(ref)})`;
  });
}

// ---------------------------------------------------------------- CSS layout

// The rule blocks of css/tokens.css. Each block takes the tokens one source declares (a set, or
// the files of one modifier context), restricted to one category, and emits their CSS for one input.
// The selectors are the island model of the stylesheet and are not derivable from the resolver.
export const CSS_LAYOUT = [
  { title: 'constants: type, space, radii, sizes, motion, accent, palette fills', selectors: [':root'],
    input: { temperature: 'cool', theme: 'dark' }, from: { set: 'base' } },
  { title: 'neutrals + theme text colours: dark, cool (default)', selectors: [':root', '[data-theme="dark"]'],
    input: { temperature: 'cool', theme: 'dark' }, from: { modifier: 'theme', category: 'color' }, scheme: true },
  { title: 'light, cool', selectors: ['[data-theme="light"]'],
    input: { temperature: 'cool', theme: 'light' }, from: { modifier: 'theme', category: 'color' }, scheme: true },
  { title: 'dark, warm', selectors: ['[data-mg-temp="warm"]', '[data-mg-temp="warm"] [data-theme="dark"]'],
    input: { temperature: 'warm', theme: 'dark' }, from: { modifier: 'theme', category: 'color' }, scheme: true },
  { title: 'light, warm', selectors: ['[data-theme="light"][data-mg-temp="warm"]', '[data-mg-temp="warm"] [data-theme="light"]', '[data-theme="light"] [data-mg-temp="warm"]'],
    input: { temperature: 'warm', theme: 'light' }, from: { modifier: 'theme', category: 'color' }, scheme: true },
  { title: 'roles, derived from the neutrals above',
    note: 'Re-declared on every element that sets a theme attribute, so islands recompute them.\n   Layers: frame (window, sidebar) -> panel (list) -> raised (detail, dialog, menu, palette).\n   Dark: each layer is one step lighter.',
    selectors: [':root', '[data-theme]', '[data-mg-temp]'], input: { temperature: 'cool', theme: 'dark' }, from: { set: 'role' } },
  { title: 'roles, light',
    note: 'Light: the frame is the darkest plane and raised panels are paper, lighter than the page,\n   so the three layers read as clearly as in dark (L* steps 3.2 / 5.3 vs 3.5 / 4.0 in dark).',
    selectors: ['[data-theme="light"]', '[data-theme="light"] [data-mg-temp]:not([data-theme="dark"])'],
    input: { temperature: 'cool', theme: 'light' }, from: { modifier: 'theme', category: 'role' } },
];

/** Tokens a layout block takes, in source order: [{ token, css }]. */
export function blockTokens(model, block, cache = new Map()) {
  const key = JSON.stringify(block.input);
  if (!cache.has(key)) cache.set(key, resolve(model, block.input));
  const set = cache.get(key);
  const ids = [];
  for (const d of set.declared) {
    if (block.from.set ? (d.kind === 'set' && d.name === block.from.set) : (d.kind === 'modifier' && d.name === block.from.modifier)) {
      for (const id of d.ids) if (!ids.includes(id)) ids.push(id);
    }
  }
  return ids
    .map((id) => set.tokens.get(id))
    .filter((t) => isEmitted(t) && (!block.from.category || t.path[0] === block.from.category))
    .map((t) => ({ token: t, css: tokenCss(t, set) }));
}

/** css/tokens.css as text. descriptions: print each $description as a comment after its property
 *  (once per property and wording). */
export function emitCss(model, { version, header, descriptions = true }) {
  const cache = new Map();
  const scheme = model.modifiers.theme?.extensions?.cssScheme;
  const described = descriptions ? new Set() : { has: () => true, add() {} }; // "property\ndescription" pairs already printed
  const lines = [`/* magik-design-system ${version} */`, header.trimEnd(), ''];
  const seen = new Set();
  for (const block of CSS_LAYOUT) {
    const body = [];
    if (block.scheme) {
      if (!scheme?.property) throw new Error('resolver: modifiers.theme.$extensions.' + NS + '.cssScheme.property is missing');
      body.push(decl(scheme.property, block.input.theme, scheme.description, described));
      seen.add(scheme.property);
    }
    for (const { token, css } of blockTokens(model, block, cache)) {
      const name = cssName(token.id);
      body.push(decl(name, css, token.$description, described));
      seen.add(name);
    }
    if (!body.length) throw new Error(`CSS block "${block.title}" is empty`);
    lines.push(block.note ? `/* ---- ${block.title} ----\n   ${block.note} */` : `/* ---- ${block.title} ---- */`);
    lines.push(block.selectors.join(',\n') + ' {', ...body, '}', '');
  }
  return lines.join('\n').replace(/\n+$/, '\n');
}

function decl(name, value, description, described) {
  if (typeof value !== 'string' || !value || /[;{}]/.test(value)) throw new Error(`${name}: bad CSS value ${JSON.stringify(value)}`);
  let out = `  ${name}: ${value};`;
  if (description && !described.has(name + '\n' + description)) {
    if (description.includes('*/')) throw new Error(`${name}: description contains */`);
    out += ` /* ${description} */`;
    described.add(name + '\n' + description);
  }
  return out;
}

// ---------------------------------------------------------------- JSON formatting

/** Deterministic JSON: objects and arrays of scalars go on one line when short. */
export function formatJson(value, width = 112) {
  const scalar = (v) => v === null || typeof v !== 'object';
  const inline = (v) => {
    if (scalar(v)) return JSON.stringify(v);
    if (Array.isArray(v)) return v.every(scalar) ? `[${v.map((x) => JSON.stringify(x)).join(', ')}]` : null;
    const parts = [];
    for (const [k, x] of Object.entries(v)) {
      const s = inline(x);
      if (s === null) return null;
      parts.push(`${JSON.stringify(k)}: ${s}`);
    }
    return parts.length ? `{ ${parts.join(', ')} }` : '{}';
  };
  const fmt = (v, indent, keyLen) => {
    if (scalar(v)) return JSON.stringify(v);
    const one = inline(v);
    if (one !== null && indent.length + keyLen + one.length <= width) return one;
    const next = indent + '  ';
    if (Array.isArray(v)) return `[\n${v.map((x) => next + fmt(x, next, 0)).join(',\n')}\n${indent}]`;
    return `{\n${Object.entries(v).map(([k, x]) => `${next}${JSON.stringify(k)}: ${fmt(x, next, JSON.stringify(k).length + 2)}`).join(',\n')}\n${indent}}`;
  };
  return fmt(value, '', 0) + '\n';
}
