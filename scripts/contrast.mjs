#!/usr/bin/env node
// Magik Design System: WCAG 2 contrast report for css/tokens.css.
//   node scripts/contrast.mjs        exits 1 if a required pair fails
//
// Reads tokens.css with the same cascade a browser applies to <html> in the four theme states,
// checks that the frozen neutrals came out exactly, then prints text contrast for
// ink / ink-2 / mute / accent-text / danger / every --mg-c-* on every surface text can land on.
import { contrast, lstar } from './lib/color.mjs';
import { compute, readTokensCss, resolveColor, textSurfaces, themeSets } from './lib/tokens.mjs';

const AA = 4.5, UI = 3;
const HUES = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet'];
let failures = 0;
const fail = (msg) => { failures++; console.log('  FAIL ' + msg); };

// ---- 1. frozen neutrals ----
const FROZEN = {
  'dark-cool':  { bg: '#0f1012', surface: '#16181b', 'surface-2': '#1e2024', line: '#282b30', 'line-strong': '#3d4148', ink: '#eceef1', 'ink-2': '#c5cad3', mute: '#8a8f98' },
  'light-cool': { bg: '#f6f7f9', surface: '#eef0f3', 'surface-2': '#e4e7eb', line: '#d6d9de', 'line-strong': '#b4b9c1', ink: '#101114', 'ink-2': '#363a41', mute: '#5f646d' },
  'dark-warm':  { bg: '#111110', surface: '#1a1a19', 'surface-2': '#232321', line: '#2c2c2a', 'line-strong': '#45453f', ink: '#ededea', 'ink-2': '#c9c9c5', mute: '#8d8d89' },
  'light-warm': { bg: '#f7f7f5', surface: '#efefec', 'surface-2': '#e6e6e2', line: '#d5d5d2', 'line-strong': '#a9a9a4', ink: '#111111', 'ink-2': '#3a3a38', mute: '#666663' },
};
const css = readTokensCss();
const { rules, sets } = themeSets(css);
console.log('Frozen neutrals (cascade on <html>)');
for (const [name, want] of Object.entries(FROZEN)) {
  const bad = Object.entries(want).filter(([k, v]) => sets[name]['--mg-' + k] !== v);
  if (bad.length) fail(`${name}: ${bad.map(([k, v]) => `--mg-${k} is ${sets[name]['--mg-' + k]}, want ${v}`).join('; ')}`);
  else console.log(`  ok   ${name}`);
}

// Nested islands: a themed element inside a differently themed <html>.
const ISLANDS = [
  ['light island in dark page', [{}, { 'data-theme': 'light' }], 'light-cool'],
  ['dark island in light page', [{ 'data-theme': 'light' }, { 'data-theme': 'dark' }], 'dark-cool'],
  ['light island in warm page', [{ 'data-mg-temp': 'warm' }, { 'data-theme': 'light' }], 'light-warm'],
  ['dark island in light warm page', [{ 'data-theme': 'light', 'data-mg-temp': 'warm' }, { 'data-theme': 'dark' }], 'dark-warm'],
  ['warm island in light page', [{ 'data-theme': 'light' }, { 'data-mg-temp': 'warm' }], 'light-warm'],
];
for (const [label, chain, want] of ISLANDS) {
  const got = compute(rules, chain);
  const keys = ['bg', 'surface-2', 'ink', 'mute', 'frame', 'raised', 'hover', 'accent-text', 'c-red'];
  const bad = keys.filter((k) => resolveColor(got['--mg-' + k]) !== sets[want]['--mg-' + k]);
  if (bad.length) fail(`${label}: ${bad.map((k) => `--mg-${k}`).join(', ')} differ from ${want}`);
  else console.log(`  ok   ${label} = ${want}`);
}

// ---- 2. text contrast ----
// Where each text token is actually used; every other pair is required.
// --mg-mute never sits on a highlighted raised item (menu / palette hover, surface-3), and never on
// --mg-hover over the frame: sidebar hover uses the panel-tone sliding indicator (or no fill
// without JS), so the sidebar count stays on --mg-frame or --mg-panel.
const NOT_USED = { mute: ['surface-3', 'hover∘raised', 'hover∘selected', 'hover∘frame', 'soft∘bg', 'soft∘frame', 'soft∘panel', 'soft∘raised'] };
const TEXT = ['ink', 'ink-2', 'mute', 'accent-text', 'danger', ...HUES.map((h) => 'c-' + h)];
const SOFT = (t) => (t === 'danger' ? '--mg-c-red-soft' : t.startsWith('c-') ? `--mg-${t}-soft` : null);

for (const [name, s] of Object.entries(sets)) {
  const cols = Object.keys(textSurfaces(s, '--mg-accent-soft'));
  console.log(`\n${name}  (text on surface, AA ${AA}:1; (n) = pair not used, shown for reference; soft = the token's own tint)`);
  console.log('  ' + ''.padEnd(16) + cols.map((c) => c.replace('hover∘', 'h∘').replace('soft∘', 's∘').padStart(11)).join(''));
  const base = textSurfaces(s);
  console.log('  ' + ''.padEnd(16) + cols.map((c) => (base[c] || '').slice(0, 7).padStart(11)).join(''));
  for (const t of TEXT) {
    const fg = s['--mg-' + t];
    const surf = textSurfaces(s, SOFT(t) || '--mg-accent-soft');
    const cells = cols.map((c) => {
      const skip = (NOT_USED[t] || []).includes(c) || (!SOFT(t) && c.startsWith('soft∘'));
      if (skip && c.startsWith('soft∘')) return '- ';
      const r = contrast(fg, surf[c]);
      if (!skip && r < AA) fail(`${name}: --mg-${t} ${fg} on ${c} ${surf[c]} = ${r.toFixed(2)}`);
      return skip ? '(' + r.toFixed(2) + ')' : r.toFixed(2) + (r < AA ? '!' : ' ');
    });
    console.log('  ' + ('--mg-' + t).padEnd(16) + cells.map((c) => c.padStart(11)).join(''));
  }

  // fills and accent fills carry dark text
  const fills = [['--mg-on-accent on --mg-accent', s['--mg-on-accent'], s['--mg-accent']],
    ...HUES.map((h) => [`--mg-on-fill on --mg-c-${h}-fill`, s['--mg-on-fill'], s[`--mg-c-${h}-fill`]]),
    ['--mg-on-fill on --mg-c-neutral-fill', s['--mg-on-fill'], s['--mg-c-neutral-fill']]];
  const fillLine = fills.map(([label, fg, bg]) => {
    const r = contrast(fg, bg);
    if (r < AA) fail(`${name}: ${label} = ${r.toFixed(2)}`);
    return `${label} ${r.toFixed(2)}`;
  });
  console.log('  fills: ' + fillLine.join(' · '));

  // non-text: focus ring / active tab line must reach 3:1 against the layer it sits on
  const ui = ['bg', 'frame', 'panel', 'raised'].map((k) => {
    const r = contrast(s['--mg-focus'], s['--mg-' + k]);
    if (r < UI) fail(`${name}: focus ring on ${k} = ${r.toFixed(2)} (needs ${UI}:1)`);
    return `${k} ${r.toFixed(2)}`;
  });
  console.log(`  focus ring (UI ${UI}:1): ` + ui.join(' · '));
}

// ---- 3. layer steps ----
console.log('\nLayer lightness, CIE L* (frame -> panel -> raised), for legibility of the layered window');
for (const [name, s] of Object.entries(sets)) {
  const L = ['frame', 'panel', 'raised'].map((k) => lstar(s['--mg-' + k]));
  const st = [Math.abs(L[1] - L[0]), Math.abs(L[2] - L[1])];
  console.log(`  ${name.padEnd(11)} ${L.map((v) => v.toFixed(1)).join(' -> ')}   steps ${st.map((v) => v.toFixed(1)).join(' / ')}   total ${(st[0] + st[1]).toFixed(1)}   page bg ${lstar(s['--mg-bg']).toFixed(1)}`);
}

console.log(failures ? `\n${failures} failing pair(s)` : '\nAll required pairs pass.');
process.exit(failures ? 1 : 0);
