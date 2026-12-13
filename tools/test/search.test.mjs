// Search ranking and verdicts on the frozen three-component manifest, including the no-match path.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { openData } from '../core/data.mjs';
import { plan, search, termQuality, terms } from '../core/search.mjs';
import { FIXTURE } from './helpers.mjs';

const data = openData(FIXTURE);

describe('search', () => {
  const cases = [
    ['primary button', 'component', 'Button'],
    ['kebab menu', 'component', 'Menu'],
    ['dropdown', 'component', 'Menu'],
    ['loading indicator', 'component', 'Spinner'],
    ['a list of actions', 'component', 'Menu'],
  ];
  for (const [query, kind, first] of cases) {
    test(`"${query}" -> ${first}`, () => {
      const r = search(data, query);
      assert.equal(r.verdict.kind, kind);
      assert.equal(r.components[0]?.name, first);
      assert.ok(r.components.every((c, i, a) => i === 0 || a[i - 1].score >= c.score), 'sorted by score');
    });
  }

  test('a classes-only thing names the classes and the demo block', () => {
    const r = search(data, 'badge');
    assert.equal(r.verdict.kind, 'classes');
    assert.match(r.verdict.message, /mg-tag/);
    assert.match(r.verdict.message, /demo\/index\.html#tags/);
    assert.match(r.verdict.message, /magik gap/);
  });

  test('a glossary name beats a word in a component description ("dialog")', () => {
    assert.equal(search(data, 'dialog').verdict.kind, 'classes');
  });

  test('something Magik does not have says so and how to compose it', () => {
    const r = search(data, 'skeleton');
    assert.equal(r.verdict.kind, 'missing');
    assert.match(r.verdict.message, /Magik has no skeleton: compose from/);
    assert.equal(search(data, 'date picker').verdict.kind, 'missing');
  });

  test('no match: plain "no component for this", the closest, and the gap command', () => {
    const r = search(data, 'xyzzy frobnicate');
    assert.equal(r.verdict.kind, 'none');
    assert.equal(r.components.length, 0);
    assert.match(r.verdict.message, /^No component for this — nothing close\. .*magik gap/);
    const near = search(data, 'confirm before delete');
    assert.match(near.verdict.message, /closest: Button/);
  });

  test('a foundation question points at tokens and rules', () => {
    const r = search(data, 'hover background');
    assert.equal(r.verdict.kind, 'foundation');
    assert.equal(r.tokens[0].name, '--mg-hover');
  });

  test('plan batches intents and returns docs-show ids', () => {
    const p = plan(data, ['primary action', 'row actions menu', 'date picker']);
    assert.equal(p.length, 3);
    assert.equal(p[0].components[0].docsId, 'components-button');
    assert.equal(p[1].components[0].name, 'Menu');
    assert.equal(p[2].verdict.kind, 'missing');
  });
});

describe('terms', () => {
  test('drops stop words and stems plurals', () => {
    assert.deepEqual(terms('Show me the buttons for a dialog'), ['button', 'dialog']);
  });
  test('termQuality: exact, prefix, typo, nothing', () => {
    assert.equal(termQuality('button', 'button'), 1);
    assert.equal(termQuality('butt', 'button'), 0.75);
    assert.equal(termQuality('buton', 'button'), 0.55);
    assert.equal(termQuality('xyz', 'button'), 0);
  });
});
