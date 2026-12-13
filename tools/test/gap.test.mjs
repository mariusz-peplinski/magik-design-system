// The gap reporter: project root discovery, header once, append, de-duplication, overrides.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { GAPS_HEADER, projectRoot, reportGap } from '../core/gap.mjs';
import { tempDir } from './helpers.mjs';

const now = new Date('2026-12-13T10:20:30.000Z');

/** A project with package.json and a nested working directory. */
function project(t) {
  const root = tempDir(t);
  writeFileSync(join(root, 'package.json'), '{}\n');
  const deep = join(root, 'src', 'pages');
  mkdirSync(deep, { recursive: true });
  return { root, deep };
}

describe('gap reporter', () => {
  test('finds the project root from a nested directory', (t) => {
    const { root, deep } = project(t);
    assert.equal(projectRoot(deep), root);
  });

  test('creates MAGIK-GAPS.md with the header, then appends', (t) => {
    const { root, deep } = project(t);
    const a = reportGap({ what: 'date picker', context: 'booking form', cwd: deep, version: '0.4.0', now, env: {} });
    assert.equal(a.file, join(root, 'MAGIK-GAPS.md'));
    assert.equal(a.created, true);
    assert.match(a.entry.id, /^gap-[0-9a-f]{8}$/);
    assert.equal(a.entry.date, '2026-12-13T10:20Z');
    const b = reportGap({ what: 'Button loading state', component: 'Button', cwd: deep, version: '0.4.0', closest: ['Button', 'Spinner'], now, env: {} });
    assert.equal(b.created, false);
    const text = readFileSync(a.file, 'utf8');
    assert.ok(text.startsWith(GAPS_HEADER));
    assert.equal(text.split('# Magik gaps').length, 2, 'one header');
    assert.match(text, /## 2026-12-13T10:20Z — date picker\n<!-- gap-[0-9a-f]{8} -->\n\n- Context: booking form\n- Magik: 0\.4\.0\n/);
    assert.match(text, /- Component: Button\n- Closest in Magik: Button, Spinner\n/);
  });

  test('the same gap twice is recorded once', (t) => {
    const { deep } = project(t);
    const first = reportGap({ what: 'date picker', cwd: deep, version: '0.4.0', now, env: {} });
    const again = reportGap({ what: '  Date   picker ', cwd: deep, version: '0.4.0', now, env: {} });
    assert.equal(again.duplicate, true);
    assert.equal(again.entry.id, first.entry.id);
    assert.equal(readFileSync(first.file, 'utf8').match(/## /g).length, 1);
  });

  test('--file and MAGIK_GAPS_FILE override the location; a directory gets MAGIK-GAPS.md', (t) => {
    const { root, deep } = project(t);
    const explicit = reportGap({ what: 'x component', cwd: deep, file: 'gaps/custom.md', version: '0.4.0', now, env: {} });
    assert.equal(explicit.file, join(deep, 'gaps', 'custom.md'));
    const fromEnv = reportGap({ what: 'y component', cwd: deep, version: '0.4.0', now, env: { MAGIK_GAPS_FILE: join(root, 'env-gaps.md') } });
    assert.equal(fromEnv.file, join(root, 'env-gaps.md'));
    const dir = reportGap({ what: 'z component', cwd: deep, file: root, version: '0.4.0', now, env: {} });
    assert.equal(dir.file, join(root, 'MAGIK-GAPS.md'));
    assert.ok(existsSync(dir.file));
  });

  test('an empty description is refused', (t) => {
    const { deep } = project(t);
    assert.throws(() => reportGap({ what: '   ', cwd: deep, version: '0.4.0', env: {} }), /Say what was missing/);
  });
});
