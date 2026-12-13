#!/usr/bin/env node
// Magik Design System: compute the derived colours in tokens/src (DTCG). Replaces derive-colors.mjs,
// with the same derivation; it writes $value in the token files instead of @derive blocks in the CSS.
//   node scripts/tokens-derive.mjs           print the values, and what --write would change
//   node scripts/tokens-derive.mjs --write   also write the changed $values into tokens/src
//   node scripts/tokens-derive.mjs --check   exit 1 if a derived $value is out of date
//   --resolver <file>                        work on another resolver document (default tokens/src)
// Then run `npm run tokens` to rebuild the CSS.
//
// Tokens marked $extensions["magik-design-system"].derive:
//   accent-ramp  color.accent-100…900: OKLCH, constant hue of color.accent, 500 = the accent itself.
//                Out-of-gamut steps lose chroma (never clipped per channel).
//   text         color.accent-text and color.c.* in theme/dark and theme/light: keep the hue (and as
//                much chroma as fits) of the accent / the Baba fill, and move lightness only as far
//                as needed for TARGET contrast on every surface text can land on, in both
//                temperatures of that theme.
//   mix          the literal of a color-mix() the CSS keeps as an expression (its $extensions css):
//                tints, the selection, and, per theme and temperature (with "of"), surface-3,
//                hover, press and scrim.
// Everything is measured on the stylesheet that tokens/src builds, evaluated by scripts/lib/tokens.mjs,
// exactly as derive-colors.mjs measured css/tokens.css.
import { writeFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { pathToFileURL } from 'node:url';
import { contrast, hexToOklch, maxChroma, oklchToHex } from './lib/color.mjs';
import { textSurfaces, themeSets } from './lib/tokens.mjs';
import { colorHex, cssName, emitCss, flatten, formatJson, hexColor, loadModel, NS, permutationId, ROOT } from './lib/tokens-dtcg.mjs';

const TARGET = 4.6;                     // AA is 4.5; keep a little margin for rounding
const HUES = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet'];
const MODES = { dark: ['dark-cool', 'dark-warm'], light: ['light-cool', 'light-warm'] };
const RAMP_LIGHTNESS = { 100: 0.965, 200: 0.915, 300: 0.85, 400: 0.755, 600: 0.555, 700: 0.465, 800: 0.375, 900: 0.29 };

/** The derivation, on the stylesheet built from `model`: { ramp, text, report[] }. */
export function derive(model) {
  const { sets } = themeSets(emitCss(model, { version: '0', header: '' }));
  const minContrast = (hex, mode, soft) => Math.min(...MODES[mode].flatMap((n) =>
    Object.values(textSurfaces(sets[n], soft)).map((bg) => contrast(hex, bg))));
  // Move L from the seed towards white (dark) or black (light) until the colour passes.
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

  const ACCENT = sets['dark-cool']['--mg-accent'];
  const acc = hexToOklch(ACCENT);
  const ramp = {};
  for (const [step, L] of Object.entries({ ...RAMP_LIGHTNESS, 500: acc.L }).sort((a, b) => a[0] - b[0])) {
    ramp[step] = Number(step) === 500 ? ACCENT : oklchToHex({ L, C: Math.min(acc.C, maxChroma(L, acc.h)), h: acc.h });
  }
  const fills = Object.fromEntries(HUES.map((h) => [h, sets['dark-cool']['--mg-c-' + h + '-fill']]));
  const textBlock = (mode) => {
    const out = { 'accent-text': fit(ACCENT, mode) };   // accent text never sits on accent-soft
    for (const h of HUES) out['c-' + h] = fit(fills[h], mode, `--mg-c-${h}-soft`);
    return out;
  };
  const text = { dark: textBlock('dark'), light: textBlock('light') };

  // the same report as derive-colors.mjs
  const report = [];
  const pad = (s, n) => String(s).padEnd(n);
  report.push(`accent ${ACCENT}  oklch(${acc.L.toFixed(4)} ${acc.C.toFixed(4)} ${acc.h.toFixed(2)})`);
  for (const [step, hex] of Object.entries(ramp)) {
    const o = hexToOklch(hex);
    report.push(`  --mg-accent-${step}: ${hex}   L ${o.L.toFixed(3)}  C ${o.C.toFixed(3)}  h ${o.h.toFixed(2)}`);
  }
  for (const mode of ['dark', 'light']) {
    const n = Object.keys(textSurfaces(sets[MODES[mode][0]], '--mg-accent-soft')).length;
    report.push('', `${mode}: text colours (min contrast over ${n} surfaces × 2 temperatures, target ${TARGET})`);
    for (const [k, hex] of Object.entries(text[mode])) {
      const seed = k === 'accent-text' ? ACCENT : fills[k.slice(2)];
      const soft = k === 'accent-text' ? null : `--mg-${k}-soft`;
      report.push(`  ${pad('--mg-' + k, 18)} ${hex}   min ${minContrast(hex, mode, soft).toFixed(2)}   (seed ${seed}, h ${hexToOklch(seed).h.toFixed(1)} -> ${hexToOklch(hex).h.toFixed(1)})`);
    }
  }
  return { sets, ramp, text, report };
}

/** Which context of which modifier a source file belongs to, e.g. { theme: 'light' }. */
function contextsOf(model, file) {
  const out = {};
  for (const [name, mod] of Object.entries(model.modifiers)) {
    for (const [ctx, sources] of Object.entries(mod.contexts)) if (sources.some((s) => s.file === file)) out[name] = ctx;
  }
  return out;
}

/** Every derived token whose $value is not what the derivation gives: [{ file, id, from, to, node, value }]. */
export function derivedChanges(model, d = derive(model)) {
  const changes = [];
  const mixLines = [];
  for (const f of model.files) {
    const ctx = contextsOf(model, f.file);
    for (const t of flatten(f)) {
      const ext = t.$extensions?.[NS];
      if (!ext?.derive) continue;
      let hex;
      if (ext.derive === 'accent-ramp') hex = d.ramp[t.path.at(-1).replace('accent-', '')];
      else if (ext.derive === 'text') {
        if (!ctx.theme) throw new Error(`${f.file}: ${t.id}: derive "text" outside a theme context`);
        hex = d.text[ctx.theme][cssName(t.id).slice(5)];
      } else if (ext.derive === 'mix') {
        if (ext.of) {
          const input = { theme: t.path[1], temperature: ctx.temperature };
          if (!MODES[input.theme] || !input.temperature) throw new Error(`${f.file}: ${t.id}: derive "mix" with "of" must sit in neutral.<theme>.* of a temperature file`);
          hex = d.sets[permutationId(input)][cssName(ext.of)];
          mixLines.push(`  ${pad(t.id, 34)} ${hex}   = ${cssName(ext.of)} in ${permutationId(input)}`);
        } else {
          const values = new Set(Object.values(d.sets).map((s) => s[cssName(t.id)]));
          if (values.size !== 1) throw new Error(`${f.file}: ${t.id}: derive "mix" without "of" differs between themes: ${[...values].join(', ')}`);
          hex = [...values][0];
          mixLines.push(`  ${pad(t.id, 34)} ${hex}`);
        }
      } else throw new Error(`${f.file}: ${t.id}: unknown derive ${ext.derive}`);
      if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(hex ?? '')) throw new Error(`${f.file}: ${t.id}: derived value ${hex} is not a hex colour`);
      const current = typeof t.$value === 'object' ? colorHex(t.$value) : String(t.$value);
      if (current !== hex) changes.push({ file: f.file, id: t.id, from: current, to: hex, node: t.raw, css: ext.css });
    }
  }
  return { changes, mixLines };
}
const pad = (s, n) => String(s).padEnd(n);

/** A colour object for `hex`; a mix with transparent keeps its exact percentage as alpha. */
function colorValue(hex, css) {
  const p = css?.match(/^color-mix\(in oklab, \{[^{}]+\} ([\d.]+)%, transparent\)$/)?.[1];
  if (p && hex.length === 9) return hexColor(hex.slice(0, 7), Number(p) / 100);
  return hexColor(hex);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--resolver');
  const model = loadModel(i > 0 ? resolvePath(process.argv[i + 1]) : undefined);
  const d = derive(model);
  const { changes, mixLines } = derivedChanges(model, d);
  console.log(d.report.join('\n'));
  console.log(`\nmixes (the literal $value behind each color-mix() in the CSS)\n${mixLines.join('\n')}`);
  console.log(changes.length ? `\n${changes.length} derived $value(s) out of date:` : '\nAll derived $values are current.');
  for (const c of changes) console.log(`  ${c.file}  ${c.id}: ${c.from} -> ${c.to}`);
  if (process.argv.includes('--write') && changes.length) {
    for (const c of changes) c.node.$value = colorValue(c.to, c.css);
    const touched = new Set(changes.map((c) => c.file));
    for (const f of model.files) if (touched.has(f.file)) writeFileSync(resolvePath(ROOT, f.file), formatJson(f.doc));
    console.log(`\nwrote ${touched.size} file(s): ${[...touched].join(', ')}. Now run npm run tokens.`);
  }
  if (process.argv.includes('--check') && changes.length) process.exit(1);
}
