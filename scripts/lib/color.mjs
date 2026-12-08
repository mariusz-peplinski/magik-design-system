// Magik Design System: tiny colour math for the build scripts (no dependencies).
// sRGB <-> linear <-> OKLab <-> OKLCH, gamut mapping by chroma reduction,
// WCAG 2 contrast, and CSS color-mix(in oklab, ...) with alpha.

export function parseHex(hex) {
  let h = String(hex).trim().replace(/^#/, '');
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) throw new Error('Not a hex colour: ' + hex);
  const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
}

export function toHex({ r, g, b, a = 1 }) {
  const c = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b) + (a < 0.9995 ? c(a) : '');
}

const toLin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const fromLin = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

export function rgbToOklab({ r, g, b, a = 1 }) {
  const R = toLin(r), G = toLin(g), B = toLin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    alpha: a,
  };
}

// Returns unclamped sRGB (may be out of gamut).
export function oklabToRgbRaw({ L, a, b, alpha = 1 }) {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
  return {
    r: fromLin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: fromLin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: fromLin(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s),
    a: alpha,
  };
}

export const oklabToOklch = ({ L, a, b, alpha = 1 }) => {
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { L, C: Math.hypot(a, b), h, alpha };
};
export const oklchToOklab = ({ L, C, h, alpha = 1 }) => ({
  L, a: C * Math.cos((h * Math.PI) / 180), b: C * Math.sin((h * Math.PI) / 180), alpha,
});

const EPS = 1e-6;
export const inGamut = (c) => [c.r, c.g, c.b].every((v) => v >= -EPS && v <= 1 + EPS);

// Largest chroma at (L, h) that stays inside sRGB.
export function maxChroma(L, h) {
  let lo = 0, hi = 0.4;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklabToRgbRaw(oklchToOklab({ L, C: mid, h })))) lo = mid; else hi = mid;
  }
  return lo;
}

// OKLCH -> sRGB hex; out-of-gamut colours keep L and h and lose chroma (no channel clipping).
export function oklchToHex({ L, C, h }) {
  const c = Math.min(C, maxChroma(L, h));
  return toHex(oklabToRgbRaw(oklchToOklab({ L, C: c, h })));
}

export const hexToOklch = (hex) => oklabToOklch(rgbToOklab(parseHex(hex)));

export function luminance(hex) {
  const { r, g, b } = typeof hex === 'string' ? parseHex(hex) : hex;
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

// Alpha-composite fg (may be translucent) over an opaque bg; returns hex.
export function over(fg, bg) {
  const f = parseHex(fg), b = parseHex(bg);
  const mix = (x, y) => x * f.a + y * (1 - f.a);
  return toHex({ r: mix(f.r, b.r), g: mix(f.g, b.g), b: mix(f.b, b.b) });
}

export function contrast(fg, bg) {
  const opaqueFg = parseHex(fg).a < 1 ? over(fg, bg) : fg;
  const a = luminance(opaqueFg), b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// CSS color-mix(in oklab, A pA, B pB) with premultiplied alpha, like browsers do.
// 'transparent' is oklab(0 0 0 / 0).
export function mixOklab(a, pa, b, pb) {
  if (pa == null && pb == null) { pa = 0.5; pb = 0.5; }
  else if (pa == null) pa = 1 - pb;
  else if (pb == null) pb = 1 - pa;
  const sum = pa + pb;
  const scale = sum < 1 ? sum : 1;
  pa /= sum; pb /= sum;
  const A = a === 'transparent' ? { L: 0, a: 0, b: 0, alpha: 0 } : rgbToOklab(parseHex(a));
  const B = b === 'transparent' ? { L: 0, a: 0, b: 0, alpha: 0 } : rgbToOklab(parseHex(b));
  const alpha = A.alpha * pa + B.alpha * pb;
  if (alpha === 0) return '#00000000';
  const pm = (k) => (A[k] * A.alpha * pa + B[k] * B.alpha * pb) / alpha;
  const rgb = oklabToRgbRaw({ L: pm('L'), a: pm('a'), b: pm('b'), alpha: alpha * scale });
  return toHex({ r: rgb.r, g: rgb.g, b: rgb.b, a: rgb.a });
}

// CIE L* (perceptual lightness, 0-100) for reporting layer steps.
export function lstar(hex) {
  const Y = luminance(hex);
  return Y > 216 / 24389 ? 116 * Math.cbrt(Y) - 16 : (24389 / 27) * Y;
}
