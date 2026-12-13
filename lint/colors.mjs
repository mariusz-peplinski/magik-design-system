// Colour parsing shared by the ESLint/oxlint plugin and the stylelint plugin.
// Finds colour literals in a CSS value string and normalises them to #rrggbbaa, so a raw colour can
// be matched against the value of a Magik token ("#0f1012 is --mg-bg in dark-cool").

/** CSS named colours (CSS Color 4), lowercase name -> #rrggbb. */
const NAMED_RAW =
  'aliceblue:f0f8ff antiquewhite:faebd7 aqua:00ffff aquamarine:7fffd4 azure:f0ffff beige:f5f5dc bisque:ffe4c4 ' +
  'black:000000 blanchedalmond:ffebcd blue:0000ff blueviolet:8a2be2 brown:a52a2a burlywood:deb887 cadetblue:5f9ea0 ' +
  'chartreuse:7fff00 chocolate:d2691e coral:ff7f50 cornflowerblue:6495ed cornsilk:fff8dc crimson:dc143c cyan:00ffff ' +
  'darkblue:00008b darkcyan:008b8b darkgoldenrod:b8860b darkgray:a9a9a9 darkgreen:006400 darkgrey:a9a9a9 ' +
  'darkkhaki:bdb76b darkmagenta:8b008b darkolivegreen:556b2f darkorange:ff8c00 darkorchid:9932cc darkred:8b0000 ' +
  'darksalmon:e9967a darkseagreen:8fbc8f darkslateblue:483d8b darkslategray:2f4f4f darkslategrey:2f4f4f ' +
  'darkturquoise:00ced1 darkviolet:9400d3 deeppink:ff1493 deepskyblue:00bfff dimgray:696969 dimgrey:696969 ' +
  'dodgerblue:1e90ff firebrick:b22222 floralwhite:fffaf0 forestgreen:228b22 fuchsia:ff00ff gainsboro:dcdcdc ' +
  'ghostwhite:f8f8ff gold:ffd700 goldenrod:daa520 gray:808080 green:008000 greenyellow:adff2f grey:808080 ' +
  'honeydew:f0fff0 hotpink:ff69b4 indianred:cd5c5c indigo:4b0082 ivory:fffff0 khaki:f0e68c lavender:e6e6fa ' +
  'lavenderblush:fff0f5 lawngreen:7cfc00 lemonchiffon:fffacd lightblue:add8e6 lightcoral:f08080 lightcyan:e0ffff ' +
  'lightgoldenrodyellow:fafad2 lightgray:d3d3d3 lightgreen:90ee90 lightgrey:d3d3d3 lightpink:ffb6c1 ' +
  'lightsalmon:ffa07a lightseagreen:20b2aa lightskyblue:87cefa lightslategray:778899 lightslategrey:778899 ' +
  'lightsteelblue:b0c4de lightyellow:ffffe0 lime:00ff00 limegreen:32cd32 linen:faf0e6 magenta:ff00ff maroon:800000 ' +
  'mediumaquamarine:66cdaa mediumblue:0000cd mediumorchid:ba55d3 mediumpurple:9370db mediumseagreen:3cb371 ' +
  'mediumslateblue:7b68ee mediumspringgreen:00fa9a mediumturquoise:48d1cc mediumvioletred:c71585 ' +
  'midnightblue:191970 mintcream:f5fffa mistyrose:ffe4e1 moccasin:ffe4b5 navajowhite:ffdead navy:000080 ' +
  'oldlace:fdf5e6 olive:808000 olivedrab:6b8e23 orange:ffa500 orangered:ff4500 orchid:da70d6 palegoldenrod:eee8aa ' +
  'palegreen:98fb98 paleturquoise:afeeee palevioletred:db7093 papayawhip:ffefd5 peachpuff:ffdab9 peru:cd853f ' +
  'pink:ffc0cb plum:dda0dd powderblue:b0e0e6 purple:800080 rebeccapurple:663399 red:ff0000 rosybrown:bc8f8f ' +
  'royalblue:4169e1 saddlebrown:8b4513 salmon:fa8072 sandybrown:f4a460 seagreen:2e8b57 seashell:fff5ee ' +
  'sienna:a0522d silver:c0c0c0 skyblue:87ceeb slateblue:6a5acd slategray:708090 slategrey:708090 snow:fffafa ' +
  'springgreen:00ff7f steelblue:4682b4 tan:d2b48c teal:008080 thistle:d8bfd8 tomato:ff6347 turquoise:40e0d0 ' +
  'violet:ee82ee wheat:f5deb3 white:ffffff whitesmoke:f5f5f5 yellow:ffff00 yellowgreen:9acd32';

export const NAMED_COLORS = new Map(NAMED_RAW.split(' ').map((p) => { const [n, h] = p.split(':'); return [n, `#${h}`]; }));

/** Keywords that are never a raw colour. */
export const COLOR_KEYWORDS = new Set(['currentcolor', 'transparent', 'inherit', 'initial', 'unset', 'revert', 'revert-layer', 'none', 'auto']);

/** Colour functions (any of them in product code is a raw colour). */
export const COLOR_FUNCTIONS = ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color', 'color-mix', 'device-cmyk'];

const HEX_RE = /(?<![\w&-])#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
const FUNC_RE = new RegExp(`(?<![\\w-])(${COLOR_FUNCTIONS.join('|')})\\(`, 'gi');
const WORD_RE = /(?<![\w#$.-])[a-z]+(?![\w(-])/gi;
const MG_VAR_RE = /var\(\s*--mg-[\w-]+\s*\)/g;

/** Index of the parenthesis closing the one opened before `start` (or the end of the string). */
function closeParen(s, start) {
  let depth = 1;
  for (let i = start; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')' && --depth === 0) return i + 1;
  }
  return s.length;
}

/**
 * Colour literals in a CSS value. `var(--mg-x)` without a fallback is masked out first, so a raw
 * fallback such as `var(--mg-ink, #fff)` is still found.
 * @param {string} text
 * @param {{ named?: boolean }} [opt] named: also report CSS named colours (only where the context is
 *   known to be a colour, because words like "tan" or "red" are also prop values and prose).
 * @returns {{ value: string, index: number, kind: 'hex'|'function'|'named' }[]}
 */
export function findColors(text, { named = true } = {}) {
  if (typeof text !== 'string' || text.length === 0) return [];
  const s = text.replace(MG_VAR_RE, (m) => ' '.repeat(m.length));
  const out = [];
  for (const m of s.matchAll(HEX_RE)) out.push({ value: m[0], index: m.index, kind: 'hex' });
  const funcSpans = [];
  for (const m of s.matchAll(FUNC_RE)) {
    const end = closeParen(s, m.index + m[0].length);
    // color-mix(in oklab, var(--mg-x) 16%, transparent) built only from tokens is not raw
    const inner = s.slice(m.index + m[0].length, end - 1);
    funcSpans.push([m.index, end]);
    if (m[1].toLowerCase() === 'color-mix' && !/#|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(/i.test(inner) && !hasNamed(inner)) continue;
    out.push({ value: text.slice(m.index, end), index: m.index, kind: 'function' });
  }
  if (named) {
    for (const m of s.matchAll(WORD_RE)) {
      const w = m[0].toLowerCase();
      if (!NAMED_COLORS.has(w)) continue;
      if (funcSpans.some(([a, b]) => m.index >= a && m.index < b)) continue;
      out.push({ value: m[0], index: m.index, kind: 'named' });
    }
  }
  // hex inside a reported function is part of it
  return out
    .filter((c) => c.kind !== 'hex' || !funcSpans.some(([a, b]) => c.index > a && c.index < b && out.some((o) => o.kind === 'function' && o.index === a)))
    .sort((a, b) => a.index - b.index);
}

function hasNamed(s) {
  for (const m of s.matchAll(WORD_RE)) if (NAMED_COLORS.has(m[0].toLowerCase())) return true;
  return false;
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const hex2 = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');

function parseChannel(v, max) {
  v = v.trim();
  if (v.endsWith('%')) return (parseFloat(v) / 100) * max;
  return parseFloat(v);
}
function parseAlpha(v) {
  if (v === undefined) return 1;
  v = v.trim();
  if (v.endsWith('%')) return parseFloat(v) / 100;
  return parseFloat(v);
}
function splitArgs(inner) {
  const [main, slashAlpha] = inner.split('/');
  const parts = main.includes(',') ? main.split(',') : main.trim().split(/\s+/);
  if (slashAlpha !== undefined) parts.push(slashAlpha);
  return parts.map((p) => p.trim()).filter(Boolean);
}
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/**
 * Normalise a colour literal to #rrggbbaa (lowercase), or undefined when it cannot be computed
 * here (lab/oklch/color-mix/...: still a raw colour, just not matched to a token).
 * @param {string} value
 */
export function normalizeColor(value) {
  if (typeof value !== 'string') return undefined;
  const v = value.trim().toLowerCase();
  if (NAMED_COLORS.has(v)) return `${NAMED_COLORS.get(v)}ff`;
  let m = /^#([0-9a-f]{3,8})$/.exec(v);
  if (m) {
    const h = m[1];
    if (h.length === 3 || h.length === 4) return `#${[...h].map((c) => c + c).join('')}${h.length === 3 ? 'ff' : ''}`;
    if (h.length === 6) return `#${h}ff`;
    if (h.length === 8) return `#${h}`;
    return undefined;
  }
  m = /^(rgba?|hsla?)\((.*)\)$/.exec(v);
  if (!m) return undefined;
  const args = splitArgs(m[2]);
  if (args.length < 3 || args.some((a) => /var\(|calc\(|none/.test(a))) return undefined;
  let rgb;
  if (m[1].startsWith('rgb')) rgb = args.slice(0, 3).map((a) => parseChannel(a, 255));
  else rgb = hslToRgb(parseFloat(args[0]), parseFloat(args[1]), parseFloat(args[2]));
  if (rgb.some((n) => Number.isNaN(n))) return undefined;
  const alpha = parseAlpha(args[3]);
  if (Number.isNaN(alpha)) return undefined;
  return `#${rgb.map(hex2).join('')}${hex2(clamp(alpha, 0, 1) * 255)}`;
}

/** True for a value that is a colour keyword (currentColor, transparent, ...). */
export function isColorKeyword(value) {
  return COLOR_KEYWORDS.has(String(value).trim().toLowerCase());
}
