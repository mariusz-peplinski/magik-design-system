// The data loader: the live sources load with the expected shape, the frozen test data is usable,
// and the Adjustable table still says what docs/guidelines.md says.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { ADJUSTABLE, PACKAGE_ROOT, getData, nearest } from '../../data.mjs';

delete process.env.MAGIK_LINT_DATA;
const TEST_DATA = path.join(PACKAGE_ROOT, 'lint', 'test-data');

describe('live data (manifest/ or the package sources)', () => {
  const d = getData();
  it('loads tokens, classes and components without warnings', () => {
    assert.deepEqual(d.warnings, []);
    assert.ok(d.tokenNames.size > 100, `tokens: ${d.tokenNames.size}`);
    assert.ok(d.classes.size > 300, `classes: ${d.classes.size}`);
    for (const name of ['Button', 'Menu', 'MenuItem', 'Spinner']) assert.ok(d.componentNames.has(name), name);
  });
  it('maps the core elements and owners', () => {
    assert.equal(d.elementMap.button, 'Button');
    assert.equal(d.ownerOf('mg-btn--primary').owners[0], 'Button');
    assert.equal(d.ownerOf('mg-menu__item').owners[0], 'MenuItem');
    assert.deepEqual(d.ownerOf('mg-btn--neon'), { owners: ['Button'], how: 'family' });
  });
  it('knows token colours per theme', () => {
    assert.ok(d.tokensForColor('#ff0066').some((t) => t.name === 'mg-accent'));
    assert.ok(d.isKnownProp('mg-ink'));
    assert.ok(d.isKnownProp('mg-progress'), 'component parameter read by the CSS');
    assert.ok(!d.isKnownProp('mg-colour-bg'));
  });
  it('knows the type-scale steps: the tokens each sets and the letter-spacing that goes with it', () => {
    assert.deepEqual(d.typeSteps.get('mg-type-title'), { size: 'mg-text-title', leading: 'mg-leading-title', weight: 'mg-weight-regular', family: 'mg-font-sans', mono: false, letterSpacing: 'var(--mg-tracking-title)' });
    assert.equal(d.typeSteps.get('mg-type-readout').mono, true);
    assert.equal(d.typeSteps.has('mg-text-title'), false);
  });
  it('resolves files from the package, not from the cwd', () => {
    const cwd = process.cwd();
    try {
      process.chdir(path.parse(cwd).root);
      assert.equal(getData({ dataDir: '' }).packageRoot, PACKAGE_ROOT);
    } finally {
      process.chdir(cwd);
    }
  });
});

describe('frozen test data', () => {
  const d = getData({ dataDir: TEST_DATA });
  it('loads pinned and alone', () => {
    assert.deepEqual(d.warnings, []);
    assert.match(d.source.tokens, /MAGIK_LINT_DATA/);
    assert.equal(d.componentNames.size, 19);
    assert.equal(d.elementMap['input[type=checkbox]'], 'Checkbox');
  });
  it('reads the type-scale steps from the source map of tokens.json', () => {
    assert.equal(d.typeSteps.get('mg-type-heading').size, 'mg-text-heading');
    assert.equal(d.typeSteps.get('mg-type-mono').mono, true);
  });
});

describe('nearest()', () => {
  const d = getData({ dataDir: TEST_DATA });
  for (const [from, to] of [['mg-colour-bg', 'mg-bg'], ['mg-text-color', 'mg-ink'], ['mg-border', 'mg-line'], ['mg-accent-50', 'mg-accent-500'], ['mg-line-width', 'mg-line-w'], ['mg-duration-fast', 'mg-dur-fast']]) {
    it(`${from} -> ${to}`, () => assert.equal(nearest(from, d.tokenList)[0], to));
  }
  it('makes no far-off guess', () => assert.deepEqual(nearest('mg-primary', d.tokenList), []));
});

describe('ADJUSTABLE matches docs/guidelines.md', () => {
  const g = fs.readFileSync(path.join(PACKAGE_ROOT, 'docs', 'guidelines.md'), 'utf8');
  it('the re-declarable list is unchanged', () => {
    assert.match(g, /re-declare density and spacing tokens \(`--mg-row`, `--mg-control-\*`, `--mg-section`, `--mg-rail`, `--mg-measure`\)/);
  });
  it('the ranges are unchanged', () => {
    assert.match(g, /rows 36–48px, controls 28–36px \(24px only inside chips and dense rows\)/);
    assert.match(g, /\| Page whitespace \| .*\| 72–160px \|/);
    assert.match(g, /\| Sidebar width \| .*\| 200–280px \|/);
    assert.match(g, /\| Line length \| .*\| 560–840px \|/);
  });
  it('the table encodes them', () => {
    const t = Object.fromEntries(ADJUSTABLE.map((a) => [a.token, [a.min, a.max]]));
    assert.deepEqual(t['mg-row'], [36, 48]);
    assert.deepEqual(t['mg-control-md'], [28, 36]);
    assert.deepEqual(t['mg-section'], [72, 160]);
    assert.deepEqual(t['mg-rail'], [200, 280]);
    assert.deepEqual(t['mg-measure'], [560, 840]);
  });
});
