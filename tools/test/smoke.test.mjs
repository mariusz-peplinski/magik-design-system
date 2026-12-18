// Smoke test of the live manifest (this repository's, or MAGIK_TEST_ROOT): shapes, exit codes and
// budgets only, so it holds for any number of components. The unit tests use the frozen fixture.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { AGENTS_INDEX_BUDGET, buildAgentsIndex, buildLlms, LLMS_BUDGET, loadManifest } from '../build/docs.mjs';
import { openData } from '../core/data.mjs';
import { search } from '../core/search.mjs';
import { LIVE_ROOT, runCli } from './helpers.mjs';

const data = openData(LIVE_ROOT);
const components = data.components();

describe(`live manifest (${LIVE_ROOT})`, () => {
  test('every command answers with JSON and exit 0', async () => {
    const run = (argv) => runCli([...argv, '--json'], { root: LIVE_ROOT });
    for (const argv of [['list'], ['search', 'button'], ['tokens', 'surface'], ['token', 'nearest', '#1e2024'], ['token', 'nearest', '12px'], ['rules', '--tier', 'fixed'], ['classes', 'mg-'], ['manifest'], ['version']]) {
      const r = await run(argv);
      assert.equal(r.code, 0, `${argv.join(' ')}: ${r.stdout}${r.stderr}`);
      assert.equal(typeof r.json(), 'object');
    }
  });

  test('every component: show works and searching its name finds it first', async () => {
    assert.ok(components.length > 0);
    for (const c of components) {
      const r = await runCli(['show', c.name, '--json'], { root: LIVE_ROOT });
      assert.equal(r.code, 0, c.name);
      assert.equal(r.json().component.name, c.name);
      assert.equal(search(data, c.name).components[0]?.name, c.name, `search "${c.name}"`);
    }
  });

  test('every component has the fields the docs and tools rely on', () => {
    for (const c of components) {
      for (const key of ['name', 'id', 'summary', 'import', 'usage', 'props', 'stories', 'classes', 'docs']) assert.ok(key in c, `${c.name}.${key}`);
      assert.ok(Array.isArray(c.usage.useWhen) && Array.isArray(c.usage.rules), c.name);
    }
  });

  test('the generated docs stay inside their budgets', () => {
    const m = loadManifest(join(LIVE_ROOT, 'manifest'));
    assert.ok(Buffer.byteLength(buildLlms(m, 'github:example/magik-design-system').text) <= LLMS_BUDGET);
    assert.ok(Buffer.byteLength(buildAgentsIndex(m).text) <= AGENTS_INDEX_BUDGET);
  });
});

// AGENTS.md ships in the package and is read by agents in the products that install it. Instructions
// for work on the design system itself are in CLAUDE.md, which stays in the repository.
describe(`AGENTS.md of the package (${LIVE_ROOT})`, () => {
  test('every section is about building a product with Magik', () => {
    const text = readFileSync(join(LIVE_ROOT, 'AGENTS.md'), 'utf8');
    const sections = [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    assert.deepEqual(sections, ['What it is', 'How to work', 'The rules that matter most', 'What you may change', 'ASCII', 'Report back']);
    assert.ok(!/<!--\s*BEGIN:/.test(text), 'a block managed by another tool');
  });
});
