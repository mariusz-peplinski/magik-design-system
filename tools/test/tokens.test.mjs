// Token lookups: parsing, OKLab distance, nearest colour per theme, nearest step per family.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { openData } from '../core/data.mjs';
import { deltaE, listTokens, nearestToken, parseColor, parseMeasure, UsageError } from '../core/tokens.mjs';
import { FIXTURE, REPO } from './helpers.mjs';

const data = openData(FIXTURE);
const hexOf = (name, theme = 'dark-cool') => data.tokens().find((t) => t.name === name).values[theme];

describe('parsing', () => {
  test('colours', () => {
    assert.deepEqual(parseColor('#fff'), { r: 1, g: 1, b: 1, a: 1 });
    assert.deepEqual(parseColor('#ff0066'), parseColor('rgb(255, 0, 102)'));
    assert.deepEqual(parseColor('rgb(255 0 102)'), parseColor('rgb(100% 0% 40%)'));
    assert.equal(parseColor('rgba(0, 0, 0, 0.5)').a, 0.5);
    assert.equal(parseColor('rgb(0 0 0 / 50%)').a, 0.5);
    assert.ok(Math.abs(parseColor('#00000080').a - 128 / 255) < 1e-9);
    assert.equal(parseColor('13px'), null);
    assert.equal(parseColor('130'), null, 'a bare number is a length, not #113300');
    assert.equal(parseColor('rgb(300, 0, 0)'), null);
  });
  test('lengths and durations', () => {
    assert.deepEqual(parseMeasure('13px'), { kind: 'length', amount: 13, unit: 'px' });
    assert.deepEqual(parseMeasure('0.75rem'), { kind: 'length', amount: 12, unit: 'px' });
    assert.deepEqual(parseMeasure('13'), { kind: 'length', amount: 13, unit: 'px' });
    assert.deepEqual(parseMeasure('0.2s'), { kind: 'duration', amount: 200, unit: 'ms' });
    assert.equal(parseMeasure('1fr'), null);
  });
});

describe('deltaE (OKLab, x100)', () => {
  test('zero for the same colour, symmetric, black to white is 100', () => {
    const a = parseColor('#1e2024');
    assert.equal(deltaE(a, a), 0);
    const b = parseColor('#ff0066');
    assert.equal(deltaE(a, b), deltaE(b, a));
    assert.ok(Math.abs(deltaE(parseColor('#000'), parseColor('#fff')) - 100) < 0.01);
  });
});

describe('nearest colour', () => {
  test('#ff0055 is a near miss of the accent in every theme', () => {
    const r = nearestToken(data, '#ff0055');
    assert.equal(r.kind, 'color');
    assert.equal(r.results.length, 4);
    for (const res of r.results) {
      assert.equal(res.matches[0].name, '--mg-accent');
      assert.ok(res.matches[0].also.includes('--mg-accent-500'), 'tokens with the same value are one answer');
      assert.equal(res.verdict, 'close');
      assert.ok(res.matches[0].deltaE > 0.5 && res.matches[0].deltaE < 5);
    }
  });

  test('an exact value is exact; ties are broken by name', () => {
    const value = hexOf('--mg-surface-2');
    const r = nearestToken(data, value, { theme: 'dark-cool' });
    const best = r.results[0].matches[0];
    assert.equal(r.results[0].verdict, 'exact');
    assert.equal(best.deltaE, 0);
    const names = [best.name, ...best.also];
    assert.ok(names.includes('--mg-surface-2'));
    assert.equal(best.name, [...names].sort()[0]);
    assert.deepEqual(best.also, [...best.also].sort());
  });

  test('opaque input never matches a translucent token; alpha input is composited', () => {
    const r = nearestToken(data, '#ffffff', { limit: 5 });
    const translucent = new Set(data.tokens().filter((t) => t.translucent).map((t) => t.name));
    for (const res of r.results) for (const m of res.matches) assert.ok(!translucent.has(m.name));
    const hover = nearestToken(data, hexOf('--mg-hover'), { theme: 'dark-cool' });
    assert.equal(hover.compositedOver, '--mg-bg');
    assert.ok([hover.results[0].matches[0].name, ...hover.results[0].matches[0].also].includes('--mg-hover'));
  });

  test('a far colour says so', () => {
    const r = nearestToken(data, '#00ff00', { theme: 'dark-cool' });
    assert.equal(r.results[0].verdict, 'far');
    assert.match(r.advice, /No colour token is close/);
  });
});

describe('nearest length and duration', () => {
  test('16px is exactly --mg-space-4', () => {
    const r = nearestToken(data, '16px', { family: 'space' });
    assert.deepEqual(r.families.map((f) => f.family), ['space']);
    assert.deepEqual(r.families[0].nearest[0], { name: '--mg-space-4', value: '16px', diff: 0 });
    assert.match(r.advice, /^Exact: --mg-space-4/);
  });

  test('13px: per family, best family first, signed differences', () => {
    const r = nearestToken(data, '13px');
    const space = r.families.find((f) => f.family === 'space');
    assert.deepEqual(space.nearest[0], { name: '--mg-space-3', value: '12px', diff: -1 });
    const diffs = r.families.map((f) => Math.abs(f.nearest[0].diff));
    assert.deepEqual(diffs, [...diffs].sort((a, b) => a - b));
  });

  test('0.75rem is 12px; 150ms is nearest --mg-dur-fast', () => {
    assert.equal(nearestToken(data, '0.75rem', { family: 'space' }).families[0].nearest[0].name, '--mg-space-3');
    const d = nearestToken(data, '150ms');
    assert.equal(d.kind, 'duration');
    assert.equal(d.families[0].nearest[0].name, '--mg-dur-fast');
  });

  test('bad input is a usage error', () => {
    assert.throws(() => nearestToken(data, 'blue'), UsageError);
    assert.throws(() => nearestToken(data, '#ff0055', { theme: 'sepia' }), UsageError);
    assert.throws(() => nearestToken(data, '13px', { family: 'nope' }), UsageError);
  });
});

describe('listTokens', () => {
  test('filters by type and group, searches by meaning', () => {
    assert.ok(listTokens(data, { type: 'color' }).tokens.every((t) => t.type === 'color'));
    assert.ok(listTokens(data, { group: 'spacing' }).tokens.every((t) => t.group.startsWith('spacing')));
    assert.equal(listTokens(data, { query: 'hover' }).tokens[0].name, '--mg-hover');
    assert.throws(() => listTokens(data, { type: 'colour' }), UsageError);
  });
});

describe('type-scale steps (--mg-type-*), on the manifest of this repository', () => {
  const live = openData(REPO);
  test('a step reads as its font shorthand, with the letter-spacing that goes with it', () => {
    const t = listTokens(live, { query: 'title', limit: 1 }).tokens[0];
    assert.equal(t.name, '--mg-type-title', 'on a tie the step comes before its parts');
    assert.equal(t.type, 'typography');
    assert.match(t.value, /^400 36px \/ 40px "IBM Plex Sans"/);
    assert.equal(t.letterSpacing, 'var(--mg-tracking-title)');
  });
  test('a font size names the steps of that size and how to set them', () => {
    const r = nearestToken(live, '36px', { family: 'font-size' });
    const step = r.families[0].nearest[0];
    assert.equal(step.name, '--mg-text-title');
    assert.deepEqual(step.steps.map((s) => s.name), ['--mg-type-title', '--mg-type-readout']);
    assert.equal(step.steps[0].css, 'font: var(--mg-type-title); letter-spacing: var(--mg-tracking-title)');
    assert.match(r.advice, /<Text variant="title">, or font: var\(--mg-type-title\); letter-spacing: var\(--mg-tracking-title\)/);
  });
  test('a length that is no font size gets no type advice', () => {
    assert.doesNotMatch(nearestToken(live, '16px', { family: 'space' }).advice, /--mg-type-/);
  });
});
