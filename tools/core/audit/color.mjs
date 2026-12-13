// Computed colours -> one canonical form: lowercase sRGB hex, 8 digits when the colour has alpha
// (#rrggbb / #rrggbbaa, the form of manifest/tokens.json). Chromium serialises computed colours as
// rgb()/rgba(), or in the space a color-mix() ran in: oklab(), oklch(), color(srgb …), lab(), lch(),
// color(display-p3 …). Out-of-gamut values are clipped per channel. Node built-ins only.
import { oklabToRgbRaw } from '../../../scripts/lib/color.mjs';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const hex2 = (v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0');
const toLin = (v) => (Math.abs(v) <= 0.04045 ? v / 12.92 : Math.sign(v) * Math.pow((Math.abs(v) + 0.055) / 1.055, 2.4));
const fromLin = (v) => (Math.abs(v) <= 0.0031308 ? 12.92 * v : Math.sign(v) * (1.055 * Math.pow(Math.abs(v), 1 / 2.4) - 0.055));
const mul = (m, [x, y, z]) => m.map((r) => r[0] * x + r[1] * y + r[2] * z);

// CSS Color 4 sample-code matrices
const XYZ65_TO_LIN_SRGB = [
  [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
  [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
  [0.05563007969699366, -0.20397695888897652, 1.0569715142428786],
];
const LIN_P3_TO_XYZ65 = [
  [0.4865709486482162, 0.26566769316909306, 0.1982172852343625],
  [0.2289745640697488, 0.6917385218365064, 0.079286914093745],
  [0, 0.04511338185890264, 1.043944368900976],
];
const D50_TO_D65 = [
  [0.9554734527042182, -0.023098536874261423, 0.0632593086610217],
  [-0.028369706963208136, 1.0099954580058226, 0.021041398966943008],
  [0.012314001688319899, -0.020507696433477912, 1.3303659366080753],
];
const D50 = [0.3457 / 0.3585, 1, (1 - 0.3457 - 0.3585) / 0.3585];

function labToSrgb(L, a, b) {
  const k = 24389 / 27;
  const e = 216 / 24389;
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const xyz = [fx ** 3 > e ? fx ** 3 : (116 * fx - 16) / k, L > k * e ? fy ** 3 : L / k, fz ** 3 > e ? fz ** 3 : (116 * fz - 16) / k].map((v, i) => v * D50[i]);
  return mul(XYZ65_TO_LIN_SRGB, mul(D50_TO_D65, xyz)).map(fromLin);
}

/** A number or percentage: `pct` is what 100% means for this channel. */
const num = (s, pct = 1) => (s === 'none' ? 0 : s.endsWith('%') ? (parseFloat(s) / 100) * pct : parseFloat(s));
const alphaOf = (s) => (s === undefined ? 1 : num(s, 1));

/**
 * Parse a computed CSS colour.
 * @returns {{ r: number, g: number, b: number, a: number } | null} sRGB 0..1 (unclipped), null when unknown
 */
export function parseCssColor(value) {
  const v = String(value).trim().toLowerCase();
  if (v === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (/^#[0-9a-f]{3,8}$/.test(v) && [4, 5, 7, 9].includes(v.length)) {
    let h = v.slice(1);
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
  }
  const m = v.match(/^([a-z-]+)\(\s*(.*?)\s*\)$/);
  if (!m) return null;
  const [, fn, body] = m;
  const [main, alpha] = body.split('/').map((s) => s.trim());
  const parts = main.split(/[\s,]+/).filter(Boolean);
  const a = alphaOf(alpha ?? (fn === 'rgba' || fn === 'rgb' ? parts[3] : undefined));
  if (fn === 'rgb' || fn === 'rgba') {
    if (parts.length < 3) return null;
    return { r: num(parts[0], 255) / 255, g: num(parts[1], 255) / 255, b: num(parts[2], 255) / 255, a };
  }
  if (fn === 'oklab' && parts.length === 3) {
    const c = oklabToRgbRaw({ L: num(parts[0], 1), a: num(parts[1], 0.4), b: num(parts[2], 0.4) });
    return { r: c.r, g: c.g, b: c.b, a };
  }
  if (fn === 'oklch' && parts.length === 3) {
    const L = num(parts[0], 1);
    const C = num(parts[1], 0.4);
    const h = (num(parts[2]) * Math.PI) / 180;
    const c = oklabToRgbRaw({ L, a: C * Math.cos(h), b: C * Math.sin(h) });
    return { r: c.r, g: c.g, b: c.b, a };
  }
  if (fn === 'lab' && parts.length === 3) {
    const [r, g, b] = labToSrgb(num(parts[0], 100), num(parts[1], 125), num(parts[2], 125));
    return { r, g, b, a };
  }
  if (fn === 'lch' && parts.length === 3) {
    const C = num(parts[1], 150);
    const h = (num(parts[2]) * Math.PI) / 180;
    const [r, g, b] = labToSrgb(num(parts[0], 100), C * Math.cos(h), C * Math.sin(h));
    return { r, g, b, a };
  }
  if (fn === 'color' && parts.length === 4) {
    const [space, ...ch] = parts;
    const [x, y, z] = ch.map((s) => num(s, 1));
    if (space === 'srgb') return { r: x, g: y, b: z, a };
    if (space === 'srgb-linear') return { r: fromLin(x), g: fromLin(y), b: fromLin(z), a };
    if (space === 'display-p3') {
      const [r, g, b] = mul(XYZ65_TO_LIN_SRGB, mul(LIN_P3_TO_XYZ65, [x, y, z].map(toLin))).map(fromLin);
      return { r, g, b, a };
    }
  }
  return null;
}

/**
 * Canonical form of a computed colour: '#rrggbb', '#rrggbbaa', 'transparent' (alpha 0), or the
 * lower-cased input when the format is unknown (compared as a string then).
 */
export function canonicalColor(value) {
  const c = parseCssColor(value);
  if (!c) return String(value).trim().toLowerCase();
  if (c.a <= 0) return 'transparent';
  return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}${c.a < 0.9995 ? hex2(c.a) : ''}`;
}

/** Every colour inside a value (a shadow, a gradient) in canonical form. */
export function canonicalizeColorsIn(value) {
  return String(value).replace(/\b(?:rgba?|oklab|oklch|lab|lch|color)\([^()]*\)/gi, (m) => canonicalColor(m));
}

/** 8-bit channels of a canonical hex, or null. */
export function channels(hex) {
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(hex);
  if (!m) return null;
  const n = (i) => parseInt(m[1].slice(i, i + 2), 16);
  return [n(0), n(2), n(4), m[2] ? parseInt(m[2], 16) : 255];
}
