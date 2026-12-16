// Token queries: list and filter, and the nearest token for a raw value (a colour by OKLab
// distance per theme; a length or a duration by step, per family).
// Runtime code: Node built-ins plus scripts/lib/color.mjs (which ships with the package).
import { parseHex, rgbToOklab } from '../../scripts/lib/color.mjs';
import { searchTokens } from './search.mjs';

/**
 * @typedef {import('./data.mjs').Data} Data
 * @typedef {import('./data.mjs').Token} Token
 */

/** Theme names, or a usage error naming them. */
export function themesOf(data, theme) {
  const all = data.themes();
  if (!theme || theme === 'all') return all;
  if (!all.includes(theme)) throw new UsageError(`Unknown theme "${theme}". Themes: ${all.join(', ')}, all.`);
  return [theme];
}

/** A bad argument: the CLI exits 2 and MCP returns an error result. */
export class UsageError extends Error {
  /** @param {string} message */
  constructor(message) {
    super(message);
    this.name = 'UsageError';
  }
}

const firstSentence = (text) => {
  const t = (text ?? '').replace(/\s+/g, ' ').trim();
  const m = t.match(/^.+?[.!?](?=\s|$)/);
  return m ? m[0] : t;
};

/** The shape every token query returns. */
const tokenOut = (t, theme, score) => ({
  name: t.name,
  type: t.type,
  group: t.group,
  value: t.values[theme] ?? t.values[Object.keys(t.values)[0]],
  ...(t.themed ? { values: t.values } : {}),
  ...(t.translucent ? { translucent: true } : {}),
  ...(t.letterSpacing !== undefined ? { letterSpacing: t.letterSpacing } : {}),
  description: t.description,
  ...(score !== undefined ? { score } : {}),
});

/**
 * Tokens, filtered: a fuzzy query, a `$type`, a group prefix. Without a query, in manifest order.
 * @param {Data} data
 * @param {{ query?: string, type?: string, group?: string, theme?: string, limit?: number }} [options]
 */
export function listTokens(data, { query, type, group, theme = 'dark-cool', limit } = {}) {
  themesOf(data, theme);
  const types = [...new Set(data.tokens().map((t) => t.type))].sort();
  if (type && !types.includes(type)) throw new UsageError(`Unknown token type "${type}". Types: ${types.join(', ')}.`);
  const inGroup = (t) => !group || t.group === group || t.group.startsWith(`${group}.`);
  const hits = query
    ? searchTokens(data, query, { limit: Infinity, type }).filter((r) => inGroup(r.token))
    : data.tokens().filter((t) => (!type || t.type === type) && inGroup(t)).map((token) => ({ token, score: undefined }));
  const list = limit ? hits.slice(0, limit) : hits;
  return {
    query: query ?? null,
    theme,
    count: hits.length,
    tokens: list.map((r) => tokenOut(r.token, theme, r.score)),
  };
}

// --- nearest ---------------------------------------------------------------------------------

/**
 * Parse `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb(r, g, b[, a])` or `rgb(r g b / a)` (0–255 or %).
 * @returns {{ r: number, g: number, b: number, a: number } | null}
 */
export function parseColor(value) {
  const v = String(value).trim().toLowerCase();
  if (/^#?[0-9a-f]{3,8}$/.test(v) && [3, 4, 6, 8].includes(v.replace('#', '').length)) {
    return v.startsWith('#') || /[a-f]/.test(v) || v.length === 6 ? parseHex(v) : null;
  }
  const m = v.match(/^rgba?\(\s*([^)]+)\)$/);
  if (!m) return null;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3 || parts.length > 4) return null;
  const channel = (p) => (p.endsWith('%') ? parseFloat(p) / 100 : parseFloat(p) / 255);
  const alpha = (p) => (p === undefined ? 1 : p.endsWith('%') ? parseFloat(p) / 100 : parseFloat(p));
  const out = { r: channel(parts[0]), g: channel(parts[1]), b: channel(parts[2]), a: alpha(parts[3]) };
  return Object.values(out).every((n) => Number.isFinite(n) && n >= 0 && n <= 1) ? out : null;
}

/** OKLab distance ×100 (ΔE OK), with the alpha difference counted when either side has alpha. */
export function deltaE(c1, c2) {
  const a = rgbToOklab(c1);
  const b = rgbToOklab(c2);
  const d = Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
  const alpha = Math.abs((c1.a ?? 1) - (c2.a ?? 1));
  return Math.round((d + alpha) * 10000) / 100;
}

/**
 * ΔE OK under 0.5 reads as the same colour; under 5 as a near miss of the token (a just-noticeable
 * step is about 2; #ff0055 against the accent #ff0066 is 2.2).
 */
export const SAME = 0.5;
export const CLOSE = 5;

/** An rgb colour with alpha, composited over an opaque one. */
const composite = (fg, bg) => {
  const mix = (x, y) => x * fg.a + y * (1 - fg.a);
  return { r: mix(fg.r, bg.r), g: mix(fg.g, bg.g), b: mix(fg.b, bg.b), a: 1 };
};

const UNIT = { px: 1, rem: 16, ms: 1, s: 1000 };

/** Parse a length (`13px`, `0.75rem`, `13`) or a duration (`150ms`, `0.2s`). */
export function parseMeasure(value) {
  const m = String(value).trim().toLowerCase().match(/^(-?\d*\.?\d+)\s*(px|rem|ms|s)?$/);
  if (!m) return null;
  const unit = m[2] ?? 'px';
  return { kind: unit === 'ms' || unit === 's' ? 'duration' : 'length', amount: parseFloat(m[1]) * UNIT[unit], unit: unit === 's' ? 'ms' : unit === 'rem' ? 'px' : unit };
}

/** The family a dimension token belongs to: its group, with readable names. */
const FAMILY = {
  'spacing.space': 'space',
  'spacing.space.fine': 'space-fine',
  spacing: 'section',
  'shape.radius': 'radius',
  size: 'size',
  'size.control': 'control',
  'typography.text': 'font-size',
  'typography.leading': 'line-height',
  'typography.ascii': 'ascii',
  typography: 'measure',
  'motion.dur': 'duration',
};
const familyOf = (t) => FAMILY[t.group] ?? t.group;

/** Families in the order an agent is most likely to want them. */
const FAMILY_ORDER = ['space', 'space-fine', 'radius', 'control', 'size', 'font-size', 'line-height', 'section', 'measure', 'ascii', 'duration'];

/**
 * The nearest token for a raw value.
 * - A colour: per theme, the closest `limit` colour tokens by ΔE OK, each with the tokens that
 *   share its value. An opaque value is compared with the opaque tokens; a value with alpha is
 *   composited over the theme's --mg-bg and compared with every token composited the same way.
 * - A length: per family (space, radius, size, font size…), the nearest step and the difference.
 * - A duration: the nearest `--mg-dur-*`.
 * @param {Data} data
 * @param {string} value
 * @param {{ theme?: string, limit?: number, family?: string }} [options]
 */
export function nearestToken(data, value, { theme = 'all', limit = 3, family } = {}) {
  const color = parseColor(value);
  if (color) return nearestColor(data, value, color, { theme, limit });
  const measure = parseMeasure(value);
  if (measure) return nearestMeasure(data, value, measure, { limit, family });
  throw new UsageError(`Cannot read "${value}": give a colour (#1e2024, #1e2024cc, rgb(30 32 36)) or a length or duration (13px, 0.75rem, 150ms).`);
}

function nearestColor(data, input, color, { theme, limit }) {
  const themes = themesOf(data, theme);
  const withAlpha = color.a < 0.9995;
  const candidates = data.tokens().filter((t) => t.type === 'color' && (withAlpha || !t.translucent));
  const bgToken = data.tokens().find((t) => t.name === '--mg-bg');
  const results = themes.map((th) => {
    const bg = bgToken ? parseHex(bgToken.values[th]) : { r: 0, g: 0, b: 0, a: 1 };
    const seen = (c) => (withAlpha ? composite(c, bg) : c);
    const target = seen(color);
    const scored = candidates
      .map((t) => ({ t, value: t.values[th], d: deltaE(target, seen(parseHex(t.values[th]))) }))
      .sort((a, b) => a.d - b.d || a.t.name.localeCompare(b.t.name));
    // tokens with the identical value are one answer with several names
    /** @type {{ name: string, value: string, deltaE: number, also: string[], description: string }[]} */
    const matches = [];
    for (const s of scored) {
      const same = matches.find((m) => m.value === s.value);
      if (same) same.also.push(s.t.name);
      else if (matches.length < limit) matches.push({ name: s.t.name, value: s.value, deltaE: s.d, also: [], description: firstSentence(s.t.description) });
    }
    const best = matches[0];
    const verdict = !best ? 'none' : best.deltaE < SAME ? 'exact' : best.deltaE < CLOSE ? 'close' : 'far';
    return { theme: th, verdict, matches };
  });
  const names = new Set(results.map((r) => r.matches[0]?.name));
  const exact = results.filter((r) => r.verdict === 'exact');
  const exactNote = exact.length
    ? `Exact in ${exact.map((r) => r.theme).join(', ')}: ${[...new Set(exact.map((r) => [r.matches[0].name, ...r.matches[0].also].join(' = ')))].join('; ')}. `
    : '';
  return {
    input,
    kind: 'color',
    ...(withAlpha ? { alpha: Math.round(color.a * 1000) / 1000, compositedOver: '--mg-bg' } : {}),
    results,
    advice:
      results.every((r) => r.verdict === 'far')
        ? 'No colour token is close: do not add a literal colour. Pick the token whose role fits (magik tokens --type color), or report the gap.'
        : names.size > 1
          ? `${exactNote}The nearest token differs per theme: choose by role (its description), not by the value in one theme.`
          : `${exactNote}Use the token, never the literal value.`,
  };
}

/** The type-scale steps (--mg-type-*) by the size token they set: { '--mg-text-title': [step, …] }, the step of the same name first. */
function stepsBySize(data) {
  /** @type {Map<string, { name: string, letterSpacing?: string }[]>} */
  const out = new Map();
  for (const t of data.tokens()) {
    if (t.type !== 'typography') continue;
    const css = t.css?.[Object.keys(t.css)[0]] ?? '';
    const size = css.match(/var\((--mg-text-[a-z0-9-]+)\)/)?.[1];
    if (!size) continue;
    if (!out.has(size)) out.set(size, []);
    out.get(size).push({ name: t.name, ...(t.letterSpacing !== undefined ? { letterSpacing: t.letterSpacing } : {}) });
  }
  for (const [size, list] of out) {
    const same = size.replace('--mg-text-', '--mg-type-');
    list.sort((a, b) => Number(b.name === same) - Number(a.name === same) || a.name.localeCompare(b.name));
  }
  return out;
}

/** "font: var(--mg-type-title); letter-spacing: var(--mg-tracking-title)" */
const stepCss = (s) => `font: var(${s.name})${s.letterSpacing ? `; letter-spacing: ${s.letterSpacing}` : ''}`;

function nearestMeasure(data, input, measure, { limit, family }) {
  const want = measure.kind === 'duration' ? ['duration'] : FAMILY_ORDER.filter((f) => f !== 'duration');
  const all = data
    .tokens()
    .filter((t) => t.type === (measure.kind === 'duration' ? 'duration' : 'dimension'))
    .map((t) => ({ t, family: familyOf(t), m: parseMeasure(t.values[Object.keys(t.values)[0]]) }))
    .filter((x) => x.m && x.m.kind === measure.kind);
  // --family space is space only; a prefix (--family line) works when no family has that exact name
  const exactFamily = family && all.some((x) => x.family === family);
  const tokens = all.filter((x) => !family || (exactFamily ? x.family === family : x.family.startsWith(family)));
  if (family && !tokens.length) {
    const families = [...new Set(data.tokens().filter((t) => t.type === 'dimension' || t.type === 'duration').map(familyOf))].sort();
    throw new UsageError(`No ${measure.kind} family "${family}". Families: ${families.join(', ')}.`);
  }
  const byFamily = new Map();
  for (const x of tokens) {
    if (!byFamily.has(x.family)) byFamily.set(x.family, []);
    byFamily.get(x.family).push(x);
  }
  const order = (f) => (want.includes(f) ? want.indexOf(f) : want.length);
  const bySize = stepsBySize(data);
  const families = [...byFamily.entries()]
    .map(([name, list]) => {
      const steps = list
        .map((x) => ({
          name: x.t.name,
          value: x.t.values[Object.keys(x.t.values)[0]],
          diff: Math.round((x.m.amount - measure.amount) * 100) / 100,
          ...(bySize.has(x.t.name) ? { steps: bySize.get(x.t.name).map((s) => ({ ...s, css: stepCss(s) })) } : {}),
        }))
        .sort((a, b) => Math.abs(a.diff) - Math.abs(b.diff) || a.diff - b.diff || a.name.localeCompare(b.name));
      return { family: name, nearest: steps.slice(0, limit) };
    })
    .sort((a, b) => Math.abs(a.nearest[0].diff) - Math.abs(b.nearest[0].diff) || order(a.family) - order(b.family) || a.family.localeCompare(b.family));
  const exact = families.filter((f) => f.nearest[0].diff === 0).map((f) => f.nearest[0].name);
  // a font size: offer the whole step (size and line height together) before the size token
  const step = families.find((f) => f.family === 'font-size')?.nearest.find((s) => s.steps)?.steps[0];
  const typeAdvice = step
    ? ` If it is a font size, set the whole step, size and line height together: <Text variant="${step.name.replace('--mg-type-', '')}">, or ${step.css}.`
    : '';
  return {
    input,
    kind: measure.kind,
    amount: measure.amount,
    unit: measure.unit,
    families,
    advice: (exact.length
      ? `Exact: ${exact.join(', ')}. Pick the family that matches what the value is for (space for gaps and padding, radius for corners, control or size for heights).`
      : measure.kind === 'duration'
        ? 'No exact step: use the nearest --mg-dur-* (motion is 140–240 ms).'
        : 'No exact step: use the nearest step of the family that fits the use. A value between steps (a 1px nudge, an optical offset) may stay literal (rule fixed.tokens.colour-always-through-tokens-spacing).') + typeAdvice,
  };
}
