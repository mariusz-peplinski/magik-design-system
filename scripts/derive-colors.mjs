#!/usr/bin/env node
// Magik Design System: derive the generated colours in css/tokens.css.
//   node scripts/derive-colors.mjs           print the values
//   node scripts/derive-colors.mjs --write   also rewrite the "@derive" blocks in css/tokens.css
//
// 1. Accent ramp --mg-accent-100…900: OKLCH, constant hue of --mg-accent, 500 = the accent itself.
//    Out-of-gamut steps lose chroma (never clipped per channel).
// 2. --mg-accent-text and --mg-c-* text colours per mode: keep the hue (and as much chroma as fits)
//    of the accent / the Baba fill, and move lightness only as far as needed for TARGET contrast
//    on every surface text can land on, in both temperatures of that mode.
import { writeFileSync } from 'node:fs';
import { contrast, hexToOklch, maxChroma, oklchToHex } from './lib/color.mjs';
import { readTokensCss, textSurfaces, themeSets, TOKENS_PATH } from './lib/tokens.mjs';

const TARGET = 4.6;                     // AA is 4.5; keep a little margin for rounding
const HUES = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet'];

const css = readTokensCss();
const { sets } = themeSets(css);

const MODES = { dark: ['dark-cool', 'dark-warm'], light: ['light-cool', 'light-warm'] };
// Lowest contrast of `hex` over every surface of both temperatures of a mode,
// including its own soft tint over each layer.
const minContrast = (hex, mode, soft) => Math.min(...MODES[mode].flatMap((n) =>
  Object.values(textSurfaces(sets[n], soft)).map((bg) => contrast(hex, bg))));

// Move L from the seed towards white (dark mode) or black (light mode) until the colour passes.
function fit(seedHex, mode, soft) {
  const seed = hexToOklch(seedHex);
  if (minContrast(seedHex, mode, soft) >= TARGET) return seedHex;
  let lo = seed.L, hi = mode === 'dark' ? 1 : 0;   // lo fails, hi passes
  const at = (L) => oklchToHex({ L, C: Math.min(seed.C, maxChroma(L, seed.h)), h: seed.h });
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (minContrast(at(mid), mode, soft) >= TARGET) hi = mid; else lo = mid;
  }
  return at(hi);
}

// ---- 1. accent ramp ----
const ACCENT = sets['dark-cool']['--mg-accent'];
const acc = hexToOklch(ACCENT);
const RAMP_L = { 100: 0.965, 200: 0.915, 300: 0.85, 400: 0.755, 500: acc.L, 600: 0.555, 700: 0.465, 800: 0.375, 900: 0.29 };
const ramp = {};
for (const [step, L] of Object.entries(RAMP_L)) {
  ramp[step] = Number(step) === 500 ? ACCENT : oklchToHex({ L, C: Math.min(acc.C, maxChroma(L, acc.h)), h: acc.h });
}

// ---- 2. text colours ----
const fills = Object.fromEntries(HUES.map((h) => [h, sets['dark-cool']['--mg-c-' + h + '-fill']]));
function textBlock(mode) {
  const out = { 'accent-text': fit(ACCENT, mode) };   // accent text never sits on accent-soft
  for (const h of HUES) out['c-' + h] = fit(fills[h], mode, `--mg-c-${h}-soft`);
  return out;
}
const text = { dark: textBlock('dark'), light: textBlock('light') };

// ---- report ----
const pad = (s, n) => String(s).padEnd(n);
console.log(`accent ${ACCENT}  oklch(${acc.L.toFixed(4)} ${acc.C.toFixed(4)} ${acc.h.toFixed(2)})`);
for (const [step, hex] of Object.entries(ramp)) {
  const o = hexToOklch(hex);
  console.log(`  --mg-accent-${step}: ${hex}   L ${o.L.toFixed(3)}  C ${o.C.toFixed(3)}  h ${o.h.toFixed(2)}`);
}
for (const mode of ['dark', 'light']) {
  const n = Object.keys(textSurfaces(sets[MODES[mode][0]], '--mg-accent-soft')).length;
  console.log(`\n${mode}: text colours (min contrast over ${n} surfaces × 2 temperatures, target ${TARGET})`);
  for (const [k, hex] of Object.entries(text[mode])) {
    const seed = k === 'accent-text' ? ACCENT : fills[k.slice(2)];
    const soft = k === 'accent-text' ? null : `--mg-${k}-soft`;
    console.log(`  ${pad('--mg-' + k, 18)} ${hex}   min ${minContrast(hex, mode, soft).toFixed(2)}   (seed ${seed}, h ${hexToOklch(seed).h.toFixed(1)} -> ${hexToOklch(hex).h.toFixed(1)})`);
  }
}

// ---- write ----
if (process.argv.includes('--write')) {
  const blocks = {
    'accent-ramp': Object.entries(ramp).map(([s, hex]) => `  --mg-accent-${s}: ${hex};`).join('\n'),
    'text-dark': Object.entries(text.dark).map(([k, hex]) => `  --mg-${k}: ${hex};`).join('\n'),
    'text-light': Object.entries(text.light).map(([k, hex]) => `  --mg-${k}: ${hex};`).join('\n'),
  };
  let count = 0;
  const next = css.replace(/(\/\* @derive:([\w-]+) \*\/\n)([\s\S]*?)(\n\s*\/\* @end \*\/)/g, (m, open, name, body, close) => {
    if (!(name in blocks)) throw new Error('Unknown @derive block: ' + name);
    count++;
    return open + blocks[name] + close;
  });
  writeFileSync(TOKENS_PATH, next);
  console.log(`\nwrote ${count} @derive blocks to ${TOKENS_PATH}`);
}
