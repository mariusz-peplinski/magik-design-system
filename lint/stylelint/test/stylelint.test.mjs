// stylelint rules, through stylelint.lint() with the shipped config. Data pinned to lint/test-data.
import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

process.env.MAGIK_LINT_DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../test-data');
const { default: stylelint } = await import('stylelint');
const { default: config } = await import('../index.mjs');

async function lint(code) {
  const { results } = await stylelint.lint({ code, config, codeFilename: 'app.css' });
  const r = results[0];
  // an invalid option would silently switch a rule off: fail loudly instead
  assert.deepEqual(r.invalidOptionWarnings, [], 'invalid rule options in the shipped config');
  return [
    ...r.warnings.map((w) => ({ rule: w.rule, text: w.text, line: w.line, column: w.column })),
    ...(r.parseErrors ?? []).map((e) => ({ rule: 'parse', text: e.text })),
  ];
}
const rulesOf = async (code) => (await lint(code)).map((w) => w.rule);

describe('magik/only-tokens', () => {
  it('passes token colours, keywords and token mixes', async () => {
    assert.deepEqual(await rulesOf('.a { color: var(--mg-ink); background: var(--mg-panel); border: var(--mg-line-w) solid var(--mg-line); outline-color: currentColor; fill: none; }\n.b { background: color-mix(in oklab, var(--mg-ink) 8%, var(--mg-bg)); }'), []);
  });
  it('reports hex, functions and named colours with the token hint', async () => {
    const w = await lint('.a { color: #0f1012; background-color: rgb(0 0 0); border-color: tomato; }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/only-tokens', 'magik/only-tokens', 'magik/only-tokens']);
    assert.match(w[0].text, /It is the value of --mg-bg \(dark-cool\)/);
    assert.equal(w[0].column, 13);
  });
  it('reports a colour inside a shorthand', async () => {
    assert.deepEqual(await rulesOf('.a { border: 1px solid #ddd; }'), ['magik/only-tokens']);
  });
  it('reports a raw fallback inside var(--mg-*)', async () => {
    const w = await lint('.a { color: var(--mg-ink, #fff); }');
    assert.equal(w.length, 1);
    assert.match(w[0].text, /fallback of var\(--mg-ink\)/);
  });
  it('reports colours of your own (custom properties holding raw colours, and their use)', async () => {
    const w = await lint(':root { --brand: #ff6600; }\n.a { color: var(--brand); }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/only-tokens', 'magik/only-tokens']);
    assert.match(w[0].text, /Custom property '--brand' holds the raw colour/);
    assert.match(w[1].text, /custom property outside Magik/);
  });
  it('reports literal fonts, radius steps, z-index, durations and easings', async () => {
    const w = await lint('.a { font-family: Inter, sans-serif; border-radius: 3px; z-index: 100; transition: opacity 200ms ease-in-out; font-size: 13px; }');
    assert.equal(w.filter((x) => x.rule === 'magik/only-tokens').length, 6, JSON.stringify(w, null, 1));
  });
  it('accepts tokens for all of those', async () => {
    assert.deepEqual(await rulesOf('.a { font-family: var(--mg-font-sans); border-radius: var(--mg-radius-control); z-index: var(--mg-z-menu); transition: opacity var(--mg-dur-base) var(--mg-ease); font-size: var(--mg-text-ui); line-height: var(--mg-leading-ui); }'), []);
  });
});

describe('magik/known-token', () => {
  it('reports an invented token with the nearest real one', async () => {
    const w = await lint('.a { color: var(--mg-text-color); padding: var(--mg-space-3); }');
    assert.equal(w.length, 1);
    assert.equal(w[0].rule, 'magik/known-token');
    assert.match(w[0].text, /Did you mean '--mg-ink'/);
  });
  it('accepts component parameters the package CSS reads', async () => {
    assert.deepEqual(await rulesOf('.a { width: var(--mg-progress); }'), []);
  });
});

describe('magik/no-ds-override', () => {
  it('reports selectors that target Magik classes and data-mg hooks', async () => {
    const w = await lint('.mg-btn { padding: 0; }\n.card .mg-btn--primary:hover { padding: 0; }\n[data-mg-open] { display: block; }\n.x [class*="mg-"] { margin: 0; }\n.mg-dialog > span { margin: 0; }');
    assert.deepEqual(w.map((x) => x.rule), Array(5).fill('magik/no-ds-override'));
    assert.match(w[0].text, /targets Magik's own markup \(\.mg-btn\)/);
  });
  it('allows the scope root and temperature hook as ancestors, and Magik markup inside :not()/:has()', async () => {
    assert.deepEqual(await rulesOf('.mg .app-header { margin: 0; }\n.mg-reading .note { margin: 0; }\n[data-mg-temp="warm"] .x { margin: 0; }\n.card:has(.mg-btn) { margin: 0; }\n.row:not(.mg-tag) { margin: 0; }'), []);
  });
  it('reports the scope root as the subject', async () => {
    assert.deepEqual(await rulesOf('.mg { margin: 0; }'), ['magik/no-ds-override']);
  });
  it('allows Adjustable tokens inside their range, reports outside and Fixed ones', async () => {
    assert.deepEqual(await rulesOf(':root { --mg-row: 40px; --mg-control-md: 30px; --mg-rail: 240px; --mg-measure: 720px; --mg-section: 96px; }'), []);
    const w = await lint(':root { --mg-row: 20px; --mg-ink: #000; --mg-section: 8rem; --mg-gutter: 4px; }');
    assert.equal(w.filter((x) => x.rule === 'magik/no-ds-override').length, 4, JSON.stringify(w, null, 1));
    assert.match(w.find((x) => /--mg-row/.test(x.text)).text, /outside its Adjustable range 36–48px/);
  });
});

describe('magik/no-forbidden', () => {
  it('reports shadows, gradients, blur, big radius, transition all, springs', async () => {
    const w = await lint('.a { box-shadow: 0 1px 2px var(--mg-line); background-image: linear-gradient(var(--mg-bg), var(--mg-panel)); backdrop-filter: blur(4px); filter: blur(2px); border-radius: 999px; transition: all var(--mg-dur-base) var(--mg-ease); transition-timing-function: cubic-bezier(.3, 1.6, .5, 1); }');
    assert.equal(w.filter((x) => x.rule === 'magik/no-forbidden').length, 7, JSON.stringify(w, null, 1));
  });
  it('reports !important on design properties but not in the reduced-motion reset', async () => {
    assert.deepEqual(await rulesOf('.a { padding: var(--mg-space-2) !important; }'), ['magik/no-forbidden']);
    assert.deepEqual(await rulesOf('@media (prefers-reduced-motion: reduce) { * { transition-duration: 0s !important; animation: none !important; } }'), []);
  });
  it('reports prefers-color-scheme as the only theme switch', async () => {
    assert.deepEqual(await rulesOf('@media (prefers-color-scheme: dark) { .a { color: var(--mg-ink); } }'), ['magik/no-forbidden']);
    assert.deepEqual(await rulesOf('[data-theme="light"] .a { color: var(--mg-ink); }\n@media (prefers-color-scheme: dark) { .a { color: var(--mg-ink); } }'), []);
  });
  it('reports emoji in content and the accent as a button fill or a status', async () => {
    const w = await lint('.a::before { content: "✨"; }\n.btn-primary { background: var(--mg-accent); }\n.toast--error { border-color: var(--mg-accent); }\n.a::after { content: "→ ✓"; }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/no-forbidden', 'magik/no-forbidden', 'magik/no-forbidden']);
  });
});

describe('magik/only-tokens: font weight and line height', () => {
  it('reports a literal weight, with the nearest token, and says there is no bold', async () => {
    const w = await lint('.a { font-weight: 700; }\n.b { font-weight: bold; }\n.c { font-weight: 600; }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/only-tokens', 'magik/only-tokens', 'magik/only-tokens']);
    assert.match(w[0].text, /nearest to 700 is var\(--mg-weight-semibold\) \(600\)/);
    assert.match(w[0].text, /no bold/);
  });
  it('reports a literal line height: a ratio, a length, a percentage', async () => {
    const w = await lint('.a { font-size: var(--mg-text-title); line-height: 1.1; }\n.b { line-height: 22px; }\n.c { line-height: 150%; }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/only-tokens', 'magik/only-tokens', 'magik/only-tokens']);
    assert.match(w[0].text, /font: var\(--mg-type-…\)/);
    assert.match(w[0].text, /--mg-leading-\* token that pairs with it/);
    assert.match(w[1].text, /nearest to 22px is var\(--mg-leading-/);
  });
  it('accepts tokens, keywords, and the line heights 1 and 0', async () => {
    assert.deepEqual(await rulesOf('.a { font-weight: var(--mg-weight-semibold); line-height: var(--mg-leading-ui); }\n.b { font-weight: normal; line-height: normal; }\n.c { font-weight: inherit; line-height: 1; }\n.d { line-height: 0; }\n.e { line-height: calc(var(--mg-leading-ui) + var(--mg-space-1)); }'), []);
  });
});

describe('magik/only-tokens: a font size from another family of tokens', () => {
  it('reports a spacing, control or layout token used as a font size, with its pixels and the nearest step', async () => {
    const w = await lint('.a { font-size: var(--mg-space-6); line-height: var(--mg-leading-title); }\n.b { font-size: var(--mg-control-md); line-height: 1; }\n.c { font-size: calc(var(--mg-space-4) * 2); line-height: 1; }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/only-tokens', 'magik/only-tokens', 'magik/only-tokens']);
    assert.match(w[0].text, /--mg-space-6 \(32px\) is not a type size/);
    assert.match(w[0].text, /nearest step to 32px is title \(36px\): <Text variant="title">, or font: var\(--mg-type-title\)/);
    assert.match(w[0].text, /line height of its step/);
    assert.equal(w[0].column, 17);
  });
  it('names the font form of a step token given as a font size', async () => {
    const w = await lint('.a { font-size: var(--mg-type-heading); line-height: var(--mg-leading-heading); }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/only-tokens']);
    assert.match(w[0].text, /together: <Text variant="heading">, or font: var\(--mg-type-heading\)/);
  });
  it('accepts the type scale, the ASCII size, a component parameter, an own property, and a sum that starts from a size', async () => {
    assert.deepEqual(await rulesOf('.a { font-size: var(--mg-text-title); line-height: var(--mg-leading-title); }\n.b { font-size: var(--mg-ascii-size); line-height: var(--mg-ascii-leading); }\n.c { font-size: var(--mg-glyphs-size, 40px); line-height: 1; }\n.d { font-size: var(--app-size); }\n.e { font-size: calc(var(--mg-text-ui) + var(--mg-space-1)); line-height: 1; }'), []);
  });
  it('leaves a token that does not exist to magik/known-token, and reports it once', async () => {
    assert.deepEqual(await rulesOf('.a { font-size: var(--mg-space-99); }'), ['magik/known-token']);
  });
  it('the corrected size with no line height is then caught by magik/paired-leading', async () => {
    assert.deepEqual(await rulesOf('.a { font-size: var(--mg-space-6); }'), ['magik/only-tokens']);
    assert.deepEqual(await rulesOf('.a { font-size: var(--mg-text-title); }'), ['magik/paired-leading']);
  });
});

describe('magik/only-tokens: the font shorthand', () => {
  it('reports one Magik token that is not a step, which the browser drops', async () => {
    const w = await lint('.a { font: var(--mg-text-title); }\n.b { font: var(--mg-font-sans); }\n.c { font: var(--mg-text-control); }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/only-tokens', 'magik/only-tokens', 'magik/only-tokens']);
    assert.match(w[0].text, /is not a font/);
    assert.match(w[0].text, /Set the whole step: <Text variant="title">, or font: var\(--mg-type-title\)/);
    assert.match(w[1].text, /font: var\(--mg-type-…\)/);
  });
  it('accepts a step, the full shorthand, keywords, a system font and an own property', async () => {
    assert.deepEqual(await rulesOf([
      '.a { font: var(--mg-type-ui); letter-spacing: var(--mg-tracking-ui); }',
      '.b { font: var(--mg-type-label, 12px sans-serif); letter-spacing: var(--mg-tracking-caps); text-transform: uppercase; }',
      '.c { font: var(--mg-weight-regular) var(--mg-text-ui) / var(--mg-leading-ui) var(--mg-font-sans); }',
      '.d { font: inherit; }',
      '.e { font: caption; }',
      '.f { font: var(--app-font); }',
    ].join('\n')), []);
  });
});

describe('magik/paired-leading', () => {
  it('reports a type-scale size in a rule with no line height, with the paired token', async () => {
    const w = await lint('.stat__value { font-size: var(--mg-text-title); font-variant-numeric: tabular-nums; }');
    assert.deepEqual(w.map((x) => x.rule), ['magik/paired-leading']);
    assert.match(w[0].text, /Set the whole step instead: <Text variant="title">, or font: var\(--mg-type-title\)/);
    assert.match(w[0].text, /<Text variant="readout">, or font: var\(--mg-type-readout\)/);
    assert.match(w[0].text, /add 'line-height: var\(--mg-leading-title\)'/);
    assert.equal(w[0].column, 27);
  });
  it('offers the pair alone where no step has the size', async () => {
    const w = await lint('.a { font-size: var(--mg-text-control); }');
    assert.match(w[0].text, /<Text variant="…">\), or add a 'line-height'/);
  });
  it('names the token Magik pairs with a size that has none of its own name, or the token list', async () => {
    assert.match((await lint('.a { font-size: var(--mg-text-hero); }'))[0].text, /var\(--mg-leading-display\)/);
    assert.match((await lint('.a { font-size: var(--mg-text-micro); }'))[0].text, /from the --mg-leading-\* tokens/);
  });
  it('accepts a step set as one value, with its letter-spacing', async () => {
    assert.deepEqual(await rulesOf('.a { font: var(--mg-type-title); letter-spacing: var(--mg-tracking-title); }\n.b { font: var(--mg-type-readout); letter-spacing: var(--mg-tracking-title); font-variant-numeric: tabular-nums; }'), []);
  });
  it('accepts a size with a line height or the font shorthand in the same rule', async () => {
    assert.deepEqual(await rulesOf('.a { font-size: var(--mg-text-title); line-height: var(--mg-leading-title); }\n.b { font: inherit; font-size: var(--mg-text-small); }'), []);
  });
  it('looks at each rule on its own: a nested rule and a media query need their own line height', async () => {
    assert.deepEqual(await rulesOf('.a { line-height: var(--mg-leading-ui); .b { font-size: var(--mg-text-title); } }'), ['magik/paired-leading']);
    assert.deepEqual(await rulesOf('.a { font-size: var(--mg-text-ui); line-height: var(--mg-leading-ui); }\n@media (min-width: 900px) { .a { font-size: var(--mg-text-title); } }'), ['magik/paired-leading']);
  });
  it('leaves sizes that are not type-scale tokens to the other rules', async () => {
    assert.deepEqual(await rulesOf('.a { font-size: inherit; }\n.b { font-size: 1em; }'), []);
  });
});

describe('disable comments', () => {
  it('a scoped disable of a Magik rule is itself reported (reportDisables)', async () => {
    const w = await lint('/* stylelint-disable-next-line magik/only-tokens -- brand colour */\n.a { color: #f00; }');
    assert.deepEqual(w.map((x) => x.rule), ['reportDisables']);
    assert.match(w[0].text, /"magik\/only-tokens" may not be disabled/);
  });
  it('a bare unscoped disable (with a description) is reported', async () => {
    assert.deepEqual(await rulesOf('/* stylelint-disable -- legacy */\n.a { color: #f00; }'), ['--report-unscoped-disables']);
  });
  it('a bare disable without a description is reported twice', async () => {
    assert.deepEqual((await rulesOf('/* stylelint-disable */\n.a { color: #f00; }')).sort(), ['--report-descriptionless-disables', '--report-unscoped-disables']);
  });
  it('a scoped disable without a description is reported twice', async () => {
    assert.deepEqual((await rulesOf('/* stylelint-disable-next-line magik/only-tokens */\n.a { color: #f00; }')).sort(), ['--report-descriptionless-disables', 'reportDisables']);
  });
  it('a needless disable is reported', async () => {
    assert.ok((await rulesOf('/* stylelint-disable-next-line color-named -- nothing */\n.a { color: var(--mg-ink); }')).includes('--report-needless-disables'));
  });
});
