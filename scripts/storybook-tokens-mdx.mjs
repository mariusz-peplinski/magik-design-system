#!/usr/bin/env node
// Generates the token reference pages of the Storybook (stories/Foundations/Tokens/*.mdx)
// from tokens/tokens.dtcg.json, so they never go stale. Run: node scripts/storybook-tokens-mdx.mjs
//
// Why literal text: Storybook builds its docs manifest (what agents read through MCP) by static
// analysis of the MDX source, and it carries the whole source text. So the six token pages are pure
// text (every value and description written out), and the swatches and specimens for human eyes
// live on one separate page, Visual.mdx, tagged !manifest so agents never receive its JSX.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'tokens/tokens.dtcg.json');
const OUT = join(root, 'stories/Foundations/Tokens');
const THEMES = ['dark-cool', 'light-cool', 'dark-warm', 'light-warm'];
const EXT = 'magik-design-system';

const dtcg = JSON.parse(readFileSync(SRC, 'utf8'));

// ---- flatten: path -> { theme -> leaf } ----------------------------------------------------
const tokens = new Map();
for (const theme of THEMES) {
  (function walk(node, path) {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      if (value && value.$value !== undefined) {
        const name = [...path, key].join('.');
        if (!tokens.has(name)) tokens.set(name, {});
        tokens.get(name)[theme] = value;
      } else walk(value, [...path, key]);
    }
  })(dtcg[theme], []);
}

// ---- helpers -------------------------------------------------------------------------------
const cssProp = (t) => t['dark-cool'].$extensions[EXT].cssProperty;
const cssVal = (leaf) => leaf.$extensions[EXT].css;
const type = (t) => t['dark-cool'].$type;

/** Escape prose for MDX: leave `code spans` alone except for table pipes. */
function esc(text) {
  return String(text)
    .split(/(`[^`]*`)/)
    .map((part, i) =>
      i % 2
        ? part.replace(/\|/g, '\\|')
        : part
            .replace(/\\/g, '\\\\')
            .replace(/</g, '\\<')
            .replace(/\{/g, '\\{')
            .replace(/\}/g, '\\}')
            .replace(/\|/g, '\\|')
            .replace(/\*/g, '\\*')
            .replace(/_/g, '\\_'),
    )
    .join('');
}
const code = (s) => '`' + String(s).replace(/\|/g, '\\|') + '`';

/** Resolved colour of a colour leaf, as text: #rrggbb, with the alpha when not opaque. */
function resolved(leaf) {
  const v = leaf.$value;
  if (!v || typeof v !== 'object' || !v.hex) return null;
  return v.alpha !== undefined && v.alpha < 1 ? `${v.hex} at ${Math.round(v.alpha * 100)}%` : v.hex;
}

/** Description; the four themes normally share it, where one differs it is listed once more. */
function description(t) {
  const base = t['dark-cool'].$description ?? '';
  const extra = THEMES.slice(1)
    .map((th) => [th, t[th].$description ?? ''])
    .filter(([, d]) => d && d !== base);
  return esc(base) + extra.map(([th, d]) => ` In ${th}: ${esc(d)}`).join('');
}

/**
 * Tables for a list of token names, split by what differs between the themes:
 *   same everywhere                    -> Token | Value | Use
 *   same CSS, resolved colours differ  -> Token | Defined as | 4 resolved colours | Use
 *   CSS differs per theme              -> Token | 4 CSS values | Use
 */
function table(names) {
  const rows = names.map((n) => {
    const t = tokens.get(n);
    const css = THEMES.map((th) => cssVal(t[th]));
    const res = THEMES.map((th) => (type(t) === 'color' ? resolved(t[th]) : null));
    const cssDiffers = new Set(css).size > 1;
    const resDiffers = !cssDiffers && type(t) === 'color' && new Set(res).size > 1;
    return { t, css, res, kind: cssDiffers ? 'css' : resDiffers ? 'res' : 'same' };
  });
  const out = [];
  const same = rows.filter((r) => r.kind === 'same');
  if (same.length) {
    out.push(
      ...(same.length < rows.length ? ['Same in all four themes:', ''] : []),
      '| Token | Value | Use |',
      '|---|---|---|',
      ...same.map(({ t, css, res }) => {
        const hex = type(t) === 'color' && !/^#[0-9a-f]{3,8}$/i.test(css[0]) && res[0] ? ` (${code(res[0])})` : '';
        return `| ${code(cssProp(t))} | ${code(css[0])}${hex} | ${description(t)} |`;
      }),
      '',
    );
  }
  const res = rows.filter((r) => r.kind === 'res');
  if (res.length) {
    out.push(
      'Defined the same in every theme, resolving to different colours:',
      '',
      `| Token | Defined as | ${THEMES.map((t) => t + ' (resolved)').join(' | ')} | Use |`,
      '|---|---|---|---|---|---|---|',
      ...res.map(({ t, css, res }) => `| ${code(cssProp(t))} | ${code(css[0])} | ${res.map((v) => code(v ?? '')).join(' | ')} | ${description(t)} |`),
      '',
    );
  }
  const diff = rows.filter((r) => r.kind === 'css');
  if (diff.length) {
    out.push(
      'Differs per theme:',
      '',
      `| Token | ${THEMES.join(' | ')} | Use |`,
      '|---|---|---|---|---|---|',
      ...diff.map(({ t, css }) => `| ${code(cssProp(t))} | ${css.map(code).join(' | ')} | ${description(t)} |`),
      '',
    );
  }
  return out.join('\n').trimEnd();
}

const names = [...tokens.keys()];
const pick = (...tests) => names.filter((n) => tests.some((t) => (t instanceof RegExp ? t.test(n) : n === t)));
const used = new Set();
const take = (list) => (list.forEach((n) => used.add(n)), list);

// ---- page specs ----------------------------------------------------------------------------
const pages = [];

pages.push({
  file: 'Colour.mdx',
  title: 'Colour',
  summary:
    'Every --mg-* colour token with its literal value in the four themes (dark-cool, light-cool, dark-warm, light-warm) and what it is for: neutrals, accent ramp, status roles, categorical palette, derived roles.',
  intro:
    'All colour is a CSS custom property. Values are given per theme: `dark-cool` is `<html>` with no attributes, `light-*` is `data-theme="light"`, `*-warm` is `data-mg-temp="warm"`. For when to use which colour, see the rules on the Colour page under Foundations. Product CSS never writes a hex value and never re-declares a colour token.',
  sections: [
    { h: 'Neutrals and text', p: 'Greys carry structure. Dark is the reference theme.', list: take(pick('color.bg', 'color.surface', 'color.surface-2', 'color.paper', 'color.line', 'color.line-strong', 'color.ink', 'color.ink-2', 'color.mute')) },
    { h: 'Accent', p: 'The one accent `#ff0066`. It means "look here / current", never a status, never a primary-button fill. Text on an accent fill is `--mg-on-accent` (dark). `--mg-accent-text` is the accent moved to 4.5:1 for use as text. The ramp 100-900 is the same hue, for hover and pressed shades, soft backgrounds and charts.', list: take(pick('color.accent', 'color.on-accent', 'color.accent-text', 'color.accent-soft', /^color\.accent-\d00$/)) },
    { h: 'Status roles', p: 'Status is always glyph + word in one of these, never colour alone. Danger is palette red, outlined.', list: take(pick('role.ok', 'role.warn', 'role.danger', 'role.info')) },
    { h: 'Categorical palette', p: 'Seven hues plus a neutral, for data, tags, chart segments and legend swatches only. `-fill` is the fill of a swatch or bar segment, `-soft` its tint, the plain name is the text/stroke form. Text on any `-fill` is `--mg-on-fill` (dark).', list: take(pick(/^color\.c\./, 'color.on-fill')) },
    { h: 'Derived roles', p: 'Layer planes and interaction states, defined from the tokens above. Components read these; product code normally does not.', list: take(pick(/^role\./).filter((n) => !used.has(n))) },
  ],
});

pages.push({
  file: 'Type.mdx',
  title: 'Type',
  summary:
    'Typography tokens: font stacks (Plex Sans, Source Code Pro + Magik Glyphs, ornament face), weights, the size and line-height scale with the class that uses each, tracking, the --mg-type-* steps for the font shorthand, measure, ASCII size.',
  intro:
    'IBM Plex Sans for words, Source Code Pro for things that are measured. Sizes are tokens; the `.mg-text-*` classes apply them. Where a size is fluid (`clamp(...)`) the value shown is the CSS, and the description gives the range. For the rules, see the Type page under Foundations.',
  sections: [
    { h: 'Steps', p: 'One step of the scale as one value for `font`: `font: var(--mg-type-title)` sets weight, size, line height and family, as the `.mg-text-*` class of the same name does. Add the letter-spacing each description names; `font` resets `font-variant-numeric`, so `tabular-nums` comes after it.', list: take(pick(/^typography\.type\./)) },
    { h: 'Font families', list: take(pick(/^typography\.font\./)) },
    { h: 'Weights', list: take(pick(/^typography\.weight\./)) },
    { h: 'Sizes', p: 'Largest to smallest. `--mg-text-base` is the running size under `.mg`.', list: take(pick(/^typography\.text\./)) },
    { h: 'Line heights', list: take(pick(/^typography\.leading\./)) },
    { h: 'Letter-spacing', p: 'In em.', list: take(pick(/^typography\.tracking\./)) },
    { h: 'Measure', list: take(pick(/^typography\.measure/)) },
    { h: 'ASCII', p: 'Size and line height of ASCII plates and fields. `.mg-ascii--sm` selects the sm pair.', list: take(pick(/^typography\.ascii\./)) },
  ],
});

pages.push({
  file: 'Spacing.mdx',
  title: 'Spacing',
  summary: 'Spacing tokens: the 4px-base scale --mg-space-1 to 9 (4 to 128px), the fine steps, and --mg-section.',
  intro:
    'A 4px base. Spacing goes through tokens where a step exists; a value between steps (a 1px nudge, an optical offset) may stay literal. For the rules, see the Spacing page under Foundations.',
  sections: [
    { h: 'Scale', list: take(pick(/^spacing\.space\.\d$/)) },
    { h: 'Fine steps', p: 'The in-between steps components use inside controls and rows.', list: take(pick(/^spacing\.space\.fine\./)) },
    { h: 'Page', list: take(pick(/^spacing\.section$/)) },
  ],
});

pages.push({
  file: 'Shape.mdx',
  title: 'Shape',
  summary: 'Shape tokens: corner radii (2px marks, 3px controls, 4px panels), line width 1px, focus ring width 2px.',
  intro:
    'Small and square. Nothing rounder than the panel radius; no pills, no circles. Lines are 1px, the focus ring is 2px with a 2px offset. For the rules, see the Shape page under Foundations.',
  sections: [
    { h: 'Radii', list: take(pick(/^shape\.radius\./)) },
    { h: 'Lines and focus ring', list: take(pick('size.line-w', 'size.focus-w')) },
  ],
});

pages.push({
  file: 'Motion.mdx',
  title: 'Motion',
  summary: 'Motion tokens: durations 140/180/240 ms and the easing curves (--mg-ease for everything new).',
  intro:
    'Motion is 140-240 ms, `--mg-ease`, on explicit properties only (never `transition: all`), and it is off under `prefers-reduced-motion`. For the rules, see the Motion page under Foundations.',
  sections: [
    { h: 'Durations', list: take(pick(/^motion\.dur\./)) },
    { h: 'Easing', list: take(pick(/^motion\.ease/)) },
  ],
});

pages.push({
  file: 'Size.mdx',
  title: 'Size',
  summary: 'Size tokens: control heights (24/28/34, input 36), row 44, rail 216, drawer, detail, inset, wrap, and z-index levels.',
  intro:
    'Heights and widths of controls and layout parts. A product may re-declare density tokens (`--mg-row`, `--mg-control-*`, `--mg-rail`) on its own root, within the ranges on the Adjustable guidelines page; never colour tokens.',
  sections: [
    { h: 'Controls and rows', list: take(pick(/^size\.control\./, 'size.input-h', 'size.row', 'size.row-head', 'size.tab-h')) },
    { h: 'Layout', list: take(pick('size.rail', 'size.drawer', 'size.detail', 'size.inset', 'size.wrap')) },
    { h: 'Stacking (z-index)', list: take(pick(/^layer\.z\./)) },
  ],
});

// ---- render --------------------------------------------------------------------------------
mkdirSync(OUT, { recursive: true });
const header = (p) => `import { Meta } from '@storybook/addon-docs/blocks';

{/* GENERATED by scripts/storybook-tokens-mdx.mjs from tokens/tokens.dtcg.json. Do not edit: change tokens/src, run \`npm run tokens\`, then \`node scripts/storybook-tokens-mdx.mjs\`. */}

<Meta
  title="Foundations/Tokens/${p.title}"
  summary=${JSON.stringify(p.summary)}
/>

# ${p.title} tokens

${esc(p.intro)}

Themes: ${THEMES.map(code).join(', ')}. The CSS name is the token; the DTCG source is \`tokens/tokens.dtcg.json\` (also \`magik-design-system/tokens/tokens.dtcg.json\`).
`;

let total = 0;
for (const p of pages) {
  let out = header(p);
  for (const s of p.sections) {
    if (!s.list.length) continue;
    out += `\n## ${s.h}\n\n${s.p ? esc(s.p) + '\n\n' : ''}${table(s.list)}\n`;
  }
  writeFileSync(join(OUT, p.file), out);
  total += s_count(p);
  console.log(`${p.file}: ${out.length} chars, ${p.sections.reduce((a, s) => a + s.list.length, 0)} tokens`);
}
function s_count(p) {
  return p.sections.reduce((a, s) => a + s.list.length, 0);
}

// ---- the human-only visual page --------------------------------------------------------------
{
  const sw = (n) => {
    const p = cssProp(tokens.get(n));
    return `<div style={{display:'flex',alignItems:'center',gap:8,font:'12px var(--mg-font-mono)',color:'var(--mg-ink-2)'}}><span style={{width:18,height:18,flex:'none',background:'var(${p})',border:'1px solid var(--mg-line-strong)'}} />${p}</div>`;
  };
  const grid = (list) =>
    `<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:'6px 16px',margin:'8px 0 20px'}}>\n${list.map(sw).join('\n')}\n</div>`;
  const colourNames = names.filter((n) => /^(color|role)\./.test(n));
  const group = (re) => colourNames.filter((n) => re.test(n));
  const types = names.filter((n) => /^typography\.text\./.test(n) && !/ornament/.test(n));
  const typeRows = types.map((n) => {
    const p = cssProp(tokens.get(n));
    const big = /display|hero/.test(p);
    return `<div style={{font:'var(--mg-weight-regular) ${big ? '40px' : `var(${p})`}/1.3 var(--mg-font-sans)',color:'var(--mg-ink-2)'}}>${p.replace('--mg-text-', '')} · Every run leaves a trace</div>`;
  });
  const spaceRows = names
    .filter((n) => /^spacing\.space\./.test(n))
    .map((n) => {
      const p = cssProp(tokens.get(n));
      return `<div style={{display:'flex',alignItems:'center',gap:10,font:'12px var(--mg-font-mono)',color:'var(--mg-mute)'}}><span style={{width:170}}>${p}</span><span style={{display:'block',height:8,width:'var(${p})',background:'var(--mg-line-strong)'}} /></div>`;
    });
  const visual = `import { Meta } from '@storybook/addon-docs/blocks';

{/* GENERATED by scripts/storybook-tokens-mdx.mjs from tokens/tokens.dtcg.json. Do not edit. Human-only: kept out of the agent manifest because it is JSX with no text values. */}

<Meta title="Foundations/Tokens/Visual" summary="Live swatches and specimens of the tokens, for human eyes. Values are on the other Tokens pages." tags={['!manifest']} />

# Visual specimens

Swatches follow the Theme switch in the toolbar. Values: see the Colour, Type and Spacing token pages.

## Neutrals and accent

${grid(group(/^color\.(bg|surface|surface-2|paper|line|line-strong|ink|ink-2|mute|accent|on-accent|accent-text)$/))}
## Accent ramp

${grid(group(/^color\.accent-\d00$/))}
## Status

${grid(group(/^role\.(ok|warn|danger|info)$/))}
## Categorical palette

${grid(group(/^color\.c\./))}
## Type scale

<div style={{display:'grid',gap:6,margin:'8px 0 20px'}}>
${typeRows.join('\n')}
</div>

Display and hero are shown at 40px here.

## Spacing

<div style={{display:'grid',gap:4,margin:'8px 0 20px'}}>
${spaceRows.join('\n')}
</div>
`;
  writeFileSync(join(OUT, 'Visual.mdx'), visual);
  console.log(`Visual.mdx: ${visual.length} chars (tagged !manifest)`);
}

const missed = names.filter((n) => !used.has(n));
if (missed.length) {
  console.error('Tokens not placed on any page:', missed.join(', '));
  process.exitCode = 1;
}
console.log(`${total} of ${names.length} tokens placed.`);
