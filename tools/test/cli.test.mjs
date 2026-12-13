// The CLI: --json shapes per command, exit codes, generated help, and data resolved from the
// package (a run from another directory).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { loadCommands } from '../cli/main.mjs';
import { FIXTURE, REPO, runCli, tempDir } from './helpers.mjs';

const keys = (o) => Object.keys(o).sort();

describe('magik --json shapes', () => {
  test('list', async () => {
    const r = await runCli(['list', '--json']);
    assert.equal(r.code, 0);
    const j = r.json();
    assert.deepEqual(keys(j), ['count', 'groups']);
    assert.deepEqual(keys(j.groups[0]), ['components', 'id', 'name']);
    assert.deepEqual(keys(j.groups[0].components[0]), ['id', 'import', 'name', 'subcomponents', 'summary']);
  });

  test('search', async () => {
    const j = (await runCli(['search', 'primary', 'button', '--json'])).json();
    assert.deepEqual(keys(j), ['components', 'glossary', 'query', 'rules', 'terms', 'tokens', 'verdict']);
    assert.deepEqual(keys(j.verdict), ['kind', 'message']);
    assert.deepEqual(keys(j.components[0]), ['docsId', 'group', 'id', 'import', 'markdown', 'name', 'score', 'summary']);
    assert.equal(j.query, 'primary button');
  });

  test('search with no match still exits 0 and says so', async () => {
    const r = await runCli(['search', 'xyzzy', 'frobnicate', '--json']);
    assert.equal(r.code, 0);
    assert.equal(r.json().verdict.kind, 'none');
  });

  test('show', async () => {
    const j = (await runCli(['show', 'Button', '--json'])).json();
    assert.deepEqual(keys(j), ['component']);
    assert.equal(j.component.name, 'Button');
    const sub = (await runCli(['show', 'menuitem', '--json'])).json();
    assert.equal(sub.component.name, 'Menu');
    assert.equal(sub.subcomponent, 'MenuItem');
  });

  test('tokens and token', async () => {
    const t = (await runCli(['tokens', 'surface', '--json'])).json();
    assert.deepEqual(keys(t), ['count', 'query', 'theme', 'tokens']);
    assert.ok(t.tokens.every((x) => x.name && x.type && x.group && x.value && x.description));
    const n = (await runCli(['token', 'nearest', '#ff0055', '--json'])).json();
    assert.deepEqual(keys(n), ['advice', 'input', 'kind', 'results']);
    assert.deepEqual(keys(n.results[0]), ['matches', 'theme', 'verdict']);
    assert.deepEqual(keys(n.results[0].matches[0]), ['also', 'deltaE', 'description', 'name', 'value']);
    const px = (await runCli(['token', 'nearest', '13px', '--json'])).json();
    assert.deepEqual(keys(px), ['advice', 'amount', 'families', 'input', 'kind', 'unit']);
    const one = (await runCli(['token', '--mg-surface', '--json'])).json();
    assert.equal(one.token.name, '--mg-surface');
  });

  test('rules, classes, manifest, version, help', async () => {
    const rules = (await runCli(['rules', '--tier', 'forbidden', '--json'])).json();
    assert.deepEqual(keys(rules), ['authority', 'count', 'query', 'rules']);
    assert.ok(rules.rules.every((r) => r.tier === 'forbidden'));
    const classes = (await runCli(['classes', 'tag', '--json'])).json();
    assert.deepEqual(keys(classes), ['classes', 'count', 'query', 'stateClasses']);
    const manifest = (await runCli(['manifest', '--json'])).json();
    assert.deepEqual(keys(manifest), ['counts', 'files', 'package', 'path', 'schemaVersion', 'storybook']);
    assert.equal(manifest.path, join(FIXTURE, 'manifest'));
    const version = (await runCli(['version', '--json'])).json();
    assert.equal(version.version, JSON.parse(readFileSync(join(FIXTURE, 'package.json'), 'utf8')).version);
    const help = (await runCli(['--help', '--json'])).json();
    assert.deepEqual(
      help.commands.map((c) => c.name),
      (await loadCommands()).map((c) => c.name),
    );
  });

  test('gap writes into the project of the working directory', async (t) => {
    const dir = tempDir(t);
    writeFileSync(join(dir, 'package.json'), '{}\n');
    const r = await runCli(['gap', 'date picker', '--context', 'test', '--json'], { cwd: dir });
    assert.equal(r.code, 0);
    const j = r.json();
    assert.deepEqual(keys(j), ['created', 'duplicate', 'entry', 'file']);
    assert.equal(j.file, join(dir, 'MAGIK-GAPS.md'));
    assert.deepEqual(keys(j.entry), ['closest', 'component', 'context', 'date', 'id', 'version', 'what']);
  });
});

describe('exit codes and errors', () => {
  test('unknown command and option: 2', async () => {
    assert.equal((await runCli(['frobnicate'])).code, 2);
    assert.equal((await runCli(['list', '--nope'])).code, 2);
    const bad = await runCli(['token', 'nearest', 'blue', '--json']);
    assert.equal(bad.code, 2);
    assert.equal(bad.json().error.kind, 'usage');
  });

  test('not found: 1, with a JSON error under --json', async () => {
    const r = await runCli(['show', 'Dialog', '--json']);
    assert.equal(r.code, 1);
    assert.equal(r.json().error.kind, 'not-found');
    assert.match(r.json().error.message, /mg-dialog/);
  });

  test('missing manifest: 1, with a clear message', async (t) => {
    const root = tempDir(t);
    writeFileSync(join(root, 'package.json'), '{"name":"x","version":"0.0.0"}');
    const r = await runCli(['list'], { root });
    assert.equal(r.code, 1);
    assert.match(r.stderr, /Magik manifest not found/);
  });

  test('help is generated for every command', async () => {
    for (const c of await loadCommands()) {
      const r = await runCli([c.name, '--help']);
      assert.equal(r.code, 0);
      assert.match(r.stdout, new RegExp(`^magik ${c.name}: `));
      assert.match(r.stdout, /--json/);
    }
  });
});

describe('bin/magik.mjs', () => {
  test('resolves its data from the package, not the working directory', (t) => {
    const dir = tempDir(t);
    const r = spawnSync(process.execPath, [join(REPO, 'bin', 'magik.mjs'), 'manifest', '--path'], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), join(REPO, 'manifest'));
  });
});
