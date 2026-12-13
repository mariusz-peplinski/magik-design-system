// The manifest builder on a built Storybook (MAGIK_TEST_STORYBOOK or storybook-static), into a
// temporary directory: records, ownership, determinism, the Storybook copy, and loud failures.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { checkManifest } from '../build/check.mjs';
import { buildManifest, SCHEMA_VERSION } from '../build/manifest.mjs';
import { openStorybook, StorybookSchemaError } from '../build/storybook-read.mjs';
import { storybookDir, tempDir } from './helpers.mjs';

const sb = storybookDir();
const skip = sb ? false : 'set MAGIK_TEST_STORYBOOK to a restricted build of Button, Menu, Spinner (see helpers.mjs)';
const read = (dir, f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));

/** Every file under a directory, as relative path -> contents. */
function snapshot(dir, base = dir, out = new Map()) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) snapshot(p, base, out);
    else out.set(p.slice(base.length), readFileSync(p));
  }
  return out;
}

describe('manifest builder', { skip }, () => {
  test('writes the records of the reference components', (t) => {
    const out = join(tempDir(t), 'manifest');
    buildManifest({ storybook: sb, out, quiet: true });
    const { schemaVersion, components, groups } = read(out, 'components.json');
    assert.equal(schemaVersion, SCHEMA_VERSION);
    const byName = Object.fromEntries(components.map((c) => [c.name, c]));
    for (const name of ['Button', 'Menu', 'Spinner']) assert.ok(byName[name], `${name} is in the manifest`);

    const button = byName.Button;
    assert.equal(button.id, 'components-button');
    assert.equal(button.import, "import { Button } from 'magik-design-system/react';");
    assert.ok(button.summary.length > 10);
    assert.ok(button.usage.useWhen.length >= 1);
    assert.ok(button.usage.rules.some((r) => r.level === 'must-not'));
    assert.deepEqual(
      button.usage.rules.map((r) => r.level),
      [...button.usage.rules.map((r) => r.level)].sort((a, b) => ['must', 'must-not', 'should', 'should-not'].indexOf(a) - ['must', 'must-not', 'should', 'should-not'].indexOf(b)),
      'rules are ordered must, must-not, should, should-not',
    );
    assert.ok(button.props.find((p) => p.name === 'variant' && p.default === "'secondary'"));
    assert.equal(button.renders.rootClass, 'mg-btn');
    assert.ok(button.classes.includes('mg-btn--primary'));
    assert.ok(button.stories.some((s) => s.inManifest && s.snippet));
    assert.equal(button.docs.markdown, 'manifest/components/Button.md');

    const menu = byName.Menu;
    assert.deepEqual(
      menu.subcomponents.map((s) => [s.name, s.renders.rootClass]),
      [
        ['MenuItem', 'mg-menu__item'],
        ['MenuSeparator', 'mg-menu__sep'],
      ],
    );
    assert.ok(groups.every((g) => g.id && g.name && Array.isArray(g.components)));
  });

  test('classes, tokens and rules', (t) => {
    const out = join(tempDir(t), 'manifest');
    buildManifest({ storybook: sb, out, quiet: true });
    const classes = read(out, 'classes.json');
    const cls = (n) => classes.classes.find((c) => c.name === n);
    assert.equal(cls('mg-btn').owner, 'Button');
    assert.equal(cls('mg-kbd').owner, null, 'a class two components render but neither owns');
    assert.ok(cls('mg-kbd').usedBy.includes('Button'));
    assert.equal(cls('mg-tag').demoBlocks[0], 'tags');
    const active = classes.stateClasses.find((s) => s.name === 'is-active');
    assert.equal(active.demoOnly, true);
    assert.ok(active.exceptions.some((e) => e.selector === '.mg-menu__item.is-active'));

    const tokens = read(out, 'tokens.json');
    assert.deepEqual(tokens.themes, ['dark-cool', 'light-cool', 'dark-warm', 'light-warm']);
    assert.ok(tokens.tokens.length >= 150);
    const surface = tokens.tokens.find((x) => x.name === '--mg-surface');
    assert.equal(surface.type, 'color');
    assert.match(surface.values['dark-cool'], /^#[0-9a-f]{6}$/);
    assert.ok(tokens.tokens.find((x) => x.name === '--mg-hover').translucent);

    const rules = read(out, 'rules.json');
    const tiers = Object.groupBy(rules.rules, (r) => r.tier);
    assert.ok(tiers.fixed.length >= 20 && tiers.adjustable.length >= 10 && tiers.forbidden.length >= 10);
    assert.ok(rules.rules.every((r) => r.id && r.level && r.text && 'check' in r));
    assert.equal(new Set(rules.rules.map((r) => r.id)).size, rules.rules.length, 'rule ids are unique');
    assert.ok(tiers.forbidden.every((r) => r.level === 'must-not'));
  });

  test('copies exactly the Storybook manifest files and their $ref targets', (t) => {
    const out = join(tempDir(t), 'manifest');
    buildManifest({ storybook: sb, out, quiet: true });
    const expected = openStorybook(sb).manifestFiles();
    const copied = [...snapshot(join(out, 'storybook')).keys()].map((p) => p.replace(/\\/g, '/').replace(/^\//, '')).sort();
    assert.deepEqual(copied, expected);
    assert.ok(copied.includes('manifests/components.json'));
    assert.equal(read(join(out, 'storybook'), 'manifests/components.json').meta.durationMs, 0, 'timing pinned for stable output');
  });

  test('is deterministic: two builds are byte-identical', (t) => {
    const dir = tempDir(t);
    buildManifest({ storybook: sb, out: join(dir, 'a'), quiet: true });
    buildManifest({ storybook: sb, out: join(dir, 'b'), quiet: true });
    const a = snapshot(join(dir, 'a'));
    const b = snapshot(join(dir, 'b'));
    assert.deepEqual([...a.keys()].sort(), [...b.keys()].sort());
    for (const [k, v] of a) assert.ok(v.equals(b.get(k)), `${k} differs between builds`);
  });

  test('the check passes with no errors and reports the gaps', (t) => {
    const out = join(tempDir(t), 'manifest');
    buildManifest({ storybook: sb, out, quiet: true });
    const r = checkManifest({ manifest: out });
    assert.deepEqual(r.errors, []);
    assert.ok(r.warnings.some((w) => JSON.stringify(w).includes('@avoidWhen')));
  });
});

describe('storybook reader', () => {
  test('fails loudly when a field it relies on is missing', (t) => {
    const dir = tempDir(t);
    mkdirSync(join(dir, 'manifests'), { recursive: true });
    writeFileSync(join(dir, 'manifests', 'components.json'), JSON.stringify({ v: 1, components: { x: { id: 'x', name: 'X' } } }));
    writeFileSync(join(dir, 'index.json'), JSON.stringify({ v: 5, entries: {} }));
    assert.throws(() => openStorybook(dir).components(), { name: 'StorybookSchemaError', message: /docgen\.\$ref/ });
  });

  test('fails loudly on an unknown manifest version', (t) => {
    const dir = tempDir(t);
    mkdirSync(join(dir, 'manifests'), { recursive: true });
    writeFileSync(join(dir, 'manifests', 'components.json'), JSON.stringify({ v: 2, components: {} }));
    assert.throws(() => openStorybook(dir), StorybookSchemaError);
  });
});
