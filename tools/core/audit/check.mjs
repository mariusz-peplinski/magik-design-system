// Compare one page's collection (in one theme) with the reference set, and group findings.
// Node built-ins only. Tolerances, each explained where it is applied:
// - colours are compared as sRGB 8-bit hex; compositing over the background is NOT attempted, so
//   an alpha colour is its own value; fully transparent colours are skipped; a colour within one
//   8-bit step per channel of an allowed one matches (oklab -> sRGB rounding differs by one step
//   between a token value written in hex and the same colour computed from color-mix());
// - zero-size, display:none, visibility:hidden and opacity:0 elements are not measured
//   (collect.mjs), nor anything inside [data-magik-audit-ignore];
// - font-size: any value inside a fluid token's clamp() range is allowed (the size depends on the
//   viewport); line-height and letter-spacing are ratios to the font size, compared to 0.005 / 0.002;
// - background images: url() layers are content (photos, illustrations) and always allowed;
//   gradients must be ones the design system itself renders (it draws a hard-stop gradient for
//   the textarea grip, so "gradient" as a kind would let every gradient through).
import { listClasses } from '../query.mjs';
import { CLOSE, deltaE, nearestToken, parseColor } from '../tokens.mjs';
import { channels } from './color.mjs';
import { GROUP, layerKind, layers, normalize, primaryFamily } from './reference.mjs';

/**
 * Audit rule -> severity, the guideline ids it enforces (manifest/rules.json) and a title.
 * Value rules are errors; page facts that an app may have a reason for are warnings.
 */
export const RULES = {
  color: { severity: 'error', ids: ['fixed.colour.all-colour-comes-from-tokens', 'forbidden.hard-coded-hex-values'], title: 'colour outside the design system' },
  'font-family': { severity: 'error', ids: ['fixed.type.ibm-plex-sans-speaks-source'], title: 'font family outside the design system' },
  'font-size': { severity: 'error', ids: ['fixed.type.use-the-type-scale-tokens'], title: 'font size off the type scale' },
  'font-weight': { severity: 'error', ids: ['fixed.type.use-the-type-scale-tokens'], title: 'font weight off the scale' },
  'line-height': { severity: 'error', ids: ['fixed.type.use-the-type-scale-tokens'], title: 'line height off the type scale' },
  'letter-spacing': { severity: 'error', ids: ['fixed.type.use-the-type-scale-tokens'], title: 'letter-spacing off the type scale' },
  radius: { severity: 'error', ids: ['fixed.shape.controls-3px-panels-windows-dialogs'], title: 'corner radius outside the design system' },
  shadow: { severity: 'error', ids: ['fixed.depth.no-shadows-gradients-blur-glow', 'forbidden.shadows-gradients-glassmorphism-blur'], title: 'box-shadow' },
  gradient: { severity: 'error', ids: ['fixed.depth.no-shadows-gradients-blur-glow', 'forbidden.shadows-gradients-glassmorphism-blur'], title: 'gradient' },
  filter: { severity: 'error', ids: ['fixed.depth.no-shadows-gradients-blur-glow', 'forbidden.shadows-gradients-glassmorphism-blur'], title: 'blur, glow or filter' },
  'unknown-class': { severity: 'error', ids: ['adjustable.new-components'], title: 'mg-* class that Magik does not have' },
  'font-loaded': { severity: 'error', ids: ['fixed.type.ibm-plex-sans-speaks-source'], title: 'web font outside the design system' },
  'root-class': { severity: 'error', ids: [], title: '<html> lacks class="mg"' },
  stylesheet: { severity: 'error', ids: ['fixed.colour.all-colour-comes-from-tokens'], title: "Magik's stylesheet is not loaded" },
  theme: { severity: 'error', ids: ['fixed.accessibility.theme-is-set-with-data'], title: 'the theme did not apply' },
  'raw-element': { severity: 'warning', ids: ['adjustable.new-components', 'fixed.accessibility.every-interactive-element-has-a'], title: 'raw element without Magik styling' },
  script: { severity: 'warning', ids: [], title: 'js/magik.js is not loaded (window.Magik missing)' },
  'font-failed': { severity: 'warning', ids: ['fixed.type.ibm-plex-sans-speaks-source'], title: 'a Magik font failed to load' },
};

/** Reference data of one theme, indexed for lookups. */
export function referenceIndex(reference, theme) {
  const t = reference.themes[theme];
  if (!t) throw new Error(`manifest/computed.json has no theme "${theme}"`);
  const px = (list) => list.map((v) => parseFloat(v)).filter((n) => Number.isFinite(n));
  return {
    theme,
    sets: Object.fromEntries(Object.entries(t).filter(([k]) => k !== 'rawHost').map(([k, v]) => [k, new Set(v)])),
    colors: t.color.map((hex) => ({ hex, ch: channels(hex) })).filter((c) => c.ch),
    primaries: new Set(t.fontFamily.map(primaryFamily)),
    fontSizes: px(t.fontSize),
    lineHeights: px(t.lineHeight),
    letterSpacings: px(t.letterSpacing),
    radiusMax: Math.max(0, ...t.radius.filter((r) => /^[\d.]+px$/.test(r)).map(parseFloat)),
    rawHost: t.rawHost ?? {},
    fluid: reference.fluidFontSizes ?? [],
    fonts: new Set((reference.fonts ?? []).map((f) => f.toLowerCase())),
    classes: new Set(reference.classes ?? []),
  };
}

const nearestNumber = (list, n) => list.reduce((best, x) => (best === null || Math.abs(x - n) < Math.abs(best - n) ? x : best), null);

function colorAllowed(idx, hex) {
  if (idx.sets.color.has(hex)) return true;
  const ch = channels(hex);
  if (!ch) return false;
  return idx.colors.some((c) => c.ch.every((v, i) => Math.abs(v - ch[i]) <= 1));
}

/** Nearest allowed colour (by ΔE OK) and nearest token of the theme. */
function colorAdvice(data, idx, hex) {
  const c = parseColor(hex);
  if (!c) return { allowed: null, token: null };
  let best = null;
  for (const x of idx.colors) {
    const d = deltaE(c, parseColor(x.hex));
    if (!best || d < best.d) best = { hex: x.hex, d };
  }
  let token = null;
  try {
    const r = nearestToken(data, hex, { theme: idx.theme, limit: 1 }).results[0];
    const m = r?.matches[0];
    if (m) token = { name: m.name, value: m.value, deltaE: m.deltaE, also: m.also };
  } catch {
    /* not a colour nearestToken reads */
  }
  return { allowed: best ? best.hex : null, token };
}

function sizeAdvice(data, px, family) {
  try {
    const r = nearestToken(data, `${px}px`, { family, limit: 1 });
    const n = r.families[0]?.nearest[0];
    return n ? { name: n.name, value: n.value, diff: n.diff } : null;
  } catch {
    return null;
  }
}

/** The component (or the classes) that stand for a raw host element. */
function rawElementFix(data, tag) {
  const base = tag.replace(/\[.*$/, '');
  for (const c of data.components()) {
    const r = (c.replaces ?? []).find((x) => x.element === base);
    if (r) return { component: r.component, fix: `use the <${r.component}> component (import { ${r.component} } from '${data.pkg().name}/react')` };
  }
  const term = { button: 'button', input: 'text field', textarea: 'text field', select: 'select', dialog: 'dialog', table: 'table' }[base];
  const entry = (data.glossary?.() ?? []).find((g) => g.terms.includes(term) && g.classes.length);
  if (entry) return { component: null, fix: `no React component yet: copy the ${entry.classes.join(' ')} markup from node_modules/${data.pkg().name}/demo/index.html${entry.demoBlocks[0] ? `#${entry.demoBlocks[0]}` : ''} (or report the gap: npx magik gap "${term}")` };
  return { component: null, fix: 'give it the Magik component or classes for its role (npx magik search)' };
}

/** The fix of a colour no token is close to: choose by role, not by nearness. */
export const BY_ROLE =
  'no close token: choose by role (text --mg-ink|ink-2|mute, surface --mg-panel|raised, line --mg-line, status --mg-ok|warn|danger|info) or use the component';

const occurrence = (rule, property, value, extra) => ({ rule, severity: RULES[rule].severity, property, value, ...extra });

/**
 * Findings of one collection against one theme's reference, ungrouped (one per property + value).
 * @param {import('./collect.mjs').Collection} col
 * @param {ReturnType<typeof referenceIndex>} idx
 * @param {{ data: import('../data.mjs').Data, expectedBg?: string | null }} ctx expectedBg: --mg-bg of the theme
 */
export function checkCollection(col, idx, { data, expectedBg }) {
  return withRuleIds(findingsOf(col, idx, { data, expectedBg }), data);
}

/** Guideline ids that exist in this package's manifest/rules.json, on every occurrence. */
function withRuleIds(out, data) {
  const ruleIds = new Set(data.rules().map((r) => r.id));
  for (const o of out) {
    o.ruleIds = [...RULES[o.rule].ids, ...(o.extraIds ?? [])].filter((id) => ruleIds.has(id));
    delete o.extraIds;
  }
  return out;
}

function findingsOf(col, idx, { data, expectedBg }) {
  const out = [];
  const page = col.page;
  if (!page.rootClass) out.push(occurrence('root-class', 'class', 'html:not(.mg)', { count: 1, examples: [], fix: 'add class="mg" to <html>: the base styles, fonts and colours of Magik apply under .mg' }));
  if (!page.accent) {
    out.push(occurrence('stylesheet', '--mg-accent', 'unset', { count: 1, examples: [], fix: `import '${data.pkg().name}/dist/magik.css' once at the app root` }));
    return out; // without the stylesheet every value would be a finding: one is enough
  }
  if (expectedBg && normalize('color', page.bg) !== normalize('color', expectedBg)) {
    out.push(occurrence('theme', '--mg-bg', normalize('color', page.bg), { count: 1, examples: [], fix: `the page did not take the ${idx.theme} theme (expected --mg-bg ${expectedBg}); does the app override data-theme / data-mg-temp on <html>?`, expected: expectedBg }));
    return out;
  }
  if (!page.magik) out.push(occurrence('script', 'window.Magik', 'undefined', { count: 1, examples: [], fix: `import '${data.pkg().name}' once (js/magik.js: menus, dialogs, spinners, theme memory)` }));

  for (const g of col.values) {
    const group = GROUP[g.prop];
    if (!group) continue;
    const value = normalize(g.prop, g.raw);
    const base = { count: g.count, examples: g.examples };
    if (group === 'color') {
      if (value === 'transparent' || colorAllowed(idx, value)) continue;
      const advice = colorAdvice(data, idx, value);
      // a token only counts as the answer when it is close (ΔE OK < CLOSE); a far one would be a guess
      const close = advice.token && advice.token.deltaE < CLOSE;
      out.push(occurrence('color', g.prop, value, { ...base, nearest: advice.allowed, token: advice.token, fix: close ? `use var(${advice.token.name})` : BY_ROLE }));
    } else if (group === 'fontFamily') {
      if (idx.sets.fontFamily.has(value) || idx.primaries.has(primaryFamily(value))) continue;
      const mono = /mono|courier|consol/i.test(value);
      out.push(occurrence('font-family', g.prop, value, { ...base, nearest: mono ? 'var(--mg-font-mono)' : 'var(--mg-font-sans)', fix: mono ? 'use var(--mg-font-mono) (numbers, IDs, code)' : 'use var(--mg-font-sans) (every word)' }));
    } else if (group === 'fontSize') {
      const px = parseFloat(value);
      if (idx.sets.fontSize.has(value) || idx.fluid.some((f) => px >= f.min - 0.01 && px <= f.max + 0.01)) continue;
      const tok = sizeAdvice(data, px, 'font-size');
      out.push(occurrence('font-size', g.prop, value, { ...base, nearest: `${nearestNumber(idx.fontSizes, px)}px`, token: tok, fix: tok ? `use var(${tok.name}) (${tok.value})` : 'use a --mg-text-* token' }));
    } else if (group === 'fontWeight') {
      if (idx.sets.fontWeight.has(value)) continue;
      out.push(occurrence('font-weight', g.prop, value, { ...base, nearest: String(nearestNumber([...idx.sets.fontWeight].map(Number), Number(value))), fix: 'use var(--mg-weight-light|regular|medium|semibold); emphasis comes from size and space, not bold' }));
    } else if (group === 'lineHeight') {
      if (value === 'normal' ? idx.sets.lineHeight.has('normal') : idx.lineHeights.some((x) => Math.abs(x - parseFloat(value)) <= 0.005)) continue;
      out.push(occurrence('line-height', g.prop, value, { ...base, nearest: String(nearestNumber(idx.lineHeights, parseFloat(value))), fix: 'use the --mg-leading-* token that pairs with the --mg-text-* size (or the component that sets both)' }));
    } else if (group === 'letterSpacing') {
      if (value === 'normal' || idx.letterSpacings.some((x) => Math.abs(x - parseFloat(value)) <= 0.002)) continue;
      out.push(occurrence('letter-spacing', g.prop, value, { ...base, nearest: `${nearestNumber(idx.letterSpacings, parseFloat(value))}em`, fix: 'use a --mg-tracking-* token' }));
    } else if (group === 'radius') {
      if (idx.sets.radius.has(value)) continue;
      const px = /^[\d.]+px$/.test(value) ? parseFloat(value) : null;
      const above = px === null || px > idx.radiusMax;
      const radii = [...idx.sets.radius].filter((r) => /^[\d.]+px$/.test(r)).map(parseFloat);
      out.push(
        occurrence('radius', g.prop, value, {
          ...base,
          nearest: px === null ? `${idx.radiusMax}px` : `${nearestNumber(radii, px)}px`,
          extraIds: above ? ['forbidden.pills-fully-round-avatars'] : [],
          fix: `use var(--mg-radius-control) (3px) on controls, var(--mg-radius-panel) (4px) on panels${above ? `; nothing rounder than ${idx.radiusMax}px` : ''}`,
        }),
      );
    } else if (group === 'textShadow') {
      if (idx.sets.textShadow?.has(value)) continue;
      out.push(occurrence('shadow', g.prop, value, { ...base, fix: 'remove it: no text shadow or glow; emphasis comes from size, weight and space' }));
    } else if (group === 'boxShadow') {
      if (idx.sets.boxShadow.has(value)) continue;
      out.push(occurrence('shadow', g.prop, value, { ...base, fix: 'remove it: depth is a surface tone plus a 1px line (background: var(--mg-raised); border: 1px solid var(--mg-line))' }));
    } else if (group === 'backgroundImage') {
      for (const layer of layers(value)) {
        const kind = layerKind(layer);
        if (kind === 'none' || kind === 'url' || idx.sets.backgroundImage.has(layer)) continue;
        out.push(occurrence('gradient', g.prop, layer, { ...base, fix: 'remove it: a flat surface token (var(--mg-panel), var(--mg-raised)) instead of a gradient' }));
      }
    } else if (group === 'backdropFilter' || group === 'filter') {
      if (idx.sets[group].has(value)) continue;
      out.push(occurrence('filter', g.prop, value, { ...base, fix: 'remove it: no blur, glow or glassmorphism (the dialog scrim is the one exception, and Magik draws it)' }));
    }
  }

  const known = new Set(data.classes().map((c) => c.name));
  for (const c of col.classes) {
    if (known.has(c.name) || idx.classes.has(c.name)) continue;
    let near = null;
    try {
      near = listClasses(data, { query: c.name, limit: 1 }).classes[0]?.name ?? null;
    } catch {
      near = null;
    }
    out.push(occurrence('unknown-class', 'class', c.name, { count: c.count, examples: c.examples, nearest: near, fix: `not a Magik class${near ? ` (nearest: ${near})` : ''}; use the component and its props, or copy real markup from demo/index.html` }));
  }

  for (const r of col.raw) {
    const allowed = idx.rawHost[r.tag] ?? idx.rawHost[r.tag.replace(/\[.*$/, '')] ?? [];
    if (r.context.some((c) => allowed.includes(c))) continue;
    const { component, fix } = rawElementFix(data, r.tag);
    out.push(occurrence('raw-element', r.tag, 'no mg-* class', { count: r.count, examples: r.examples, component, fix }));
  }

  const seen = new Set();
  for (const f of col.fonts) {
    const fam = f.family.toLowerCase();
    if (f.status === 'loaded' && !idx.fonts.has(fam) && !seen.has(fam)) {
      seen.add(fam);
      out.push(occurrence('font-loaded', 'font', f.family, { count: 1, examples: [], fix: 'remove the web font; Magik bundles IBM Plex Sans and Source Code Pro (dist/magik.css loads them)' }));
    }
    if (f.status === 'error' && idx.fonts.has(fam) && !seen.has(`!${fam}`)) {
      seen.add(`!${fam}`);
      out.push(occurrence('font-failed', 'font', f.family, { count: 1, examples: [], fix: `the bundled font did not load: is ${data.pkg().name}/fonts/ served next to dist/magik.css?` }));
    }
  }

  return out;
}

/** One token, close in every theme the value appears in, is an answer; anything else is a choice by role. */
function colorFix(g) {
  const names = [...new Set(g.tokens.map((t) => t.name))];
  if (names.length === 1 && g.tokens.every((t) => t.deltaE < CLOSE)) return `use var(${names[0]}) (ΔE ${Math.max(...g.tokens.map((t) => t.deltaE))})`;
  return BY_ROLE;
}

const SEVERITY_ORDER = { error: 0, warning: 1 };
// page facts first: when the stylesheet or the root class is missing, the value findings follow from it
const PAGE_FIRST = { stylesheet: 0, theme: 1, 'root-class': 2, script: 3 };
const pageOrder = (rule) => PAGE_FIRST[rule] ?? 9;

/**
 * Group occurrences of several runs by rule + property + value: a count, the themes, URLs and
 * viewports it appears in, up to three examples, the nearest token per theme. Worst first.
 * @param {{ url: string, path: string, theme: string, viewport: string, findings: any[] }[]} runs
 */
export function groupFindings(runs, { maxExamples = 3 } = {}) {
  const groups = new Map();
  for (const run of runs) {
    for (const f of run.findings) {
      const key = `${f.rule}\u0000${f.property}\u0000${f.value}`;
      let g = groups.get(key);
      if (!g) {
        g = {
          rule: f.rule,
          severity: f.severity,
          property: f.property,
          value: f.value,
          count: 0,
          themes: [],
          paths: [],
          viewports: [],
          nearest: f.nearest ?? null,
          tokens: [],
          ruleIds: f.ruleIds ?? [],
          fix: f.fix,
          examples: [],
          ...(f.component !== undefined ? { component: f.component } : {}),
          ...(f.impact ? { impact: f.impact, help: f.help } : {}),
        };
        groups.set(key, g);
      }
      g.count += f.count ?? 1;
      if (!g.themes.includes(run.theme)) g.themes.push(run.theme);
      if (!g.paths.includes(run.path)) g.paths.push(run.path);
      if (!g.viewports.includes(run.viewport)) g.viewports.push(run.viewport);
      if (f.token && !g.tokens.some((t) => t.theme === run.theme)) g.tokens.push({ theme: run.theme, ...f.token });
      for (const ex of f.examples ?? []) {
        if (g.examples.length >= maxExamples) break;
        if (!g.examples.some((x) => x.selector === ex.selector)) g.examples.push({ ...ex, path: run.path, theme: run.theme });
      }
    }
  }
  for (const g of groups.values()) if (g.rule === 'color') g.fix = colorFix(g);
  return [...groups.values()].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || pageOrder(a.rule) - pageOrder(b.rule) || b.count - a.count || a.rule.localeCompare(b.rule) || String(a.value).localeCompare(String(b.value)),
  );
}

