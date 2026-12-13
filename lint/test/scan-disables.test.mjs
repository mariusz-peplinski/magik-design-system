import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanDisables } from '../scan-disables.mjs';

const CLI = fileURLToPath(new URL('../scan-disables.mjs', import.meta.url));

// every temporary project of this file, removed when the process ends
const made = [];
process.on('exit', () => {
  for (const dir of made) fs.rmSync(dir, { recursive: true, force: true });
});

function project(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'magik-scan-'));
  made.push(dir);
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

const SAMPLE = {
  'src/a.tsx': [
    '// eslint-disable-next-line magik/no-raw-color -- brand',
    'const a = 1; // eslint-disable-line',
    '/* eslint-disable */',
    '/* eslint magik/no-raw-color: off */',
    '{/* oxlint-disable-next-line no-console */}',
    '// @ts-ignore',
    '// @ts-expect-error: wrong types upstream',
    '// biome-ignore lint: x',
    '// a comment about eslint-disable is prose, not a directive',
    'const s = "no directive here";',
  ].join('\n'),
  'src/b.ts': '// @ts-nocheck\nexport {};\n',
  'src/c.css': '/* stylelint-disable-next-line magik/only-tokens -- x */\n.a { color: red; }\n',
  'node_modules/x/index.js': '// eslint-disable-next-line\n',
};

describe('scanDisables()', () => {
  it('finds every kind of disable and skips prose and node_modules', () => {
    const dir = project(SAMPLE);
    const r = scanDisables({ cwd: dir, allowFile: null });
    assert.deepEqual(r.hits.map((h) => `${h.file}:${h.line} ${h.kind}`), [
      'src/a.tsx:1 eslint-disable', 'src/a.tsx:2 eslint-disable', 'src/a.tsx:3 eslint-disable', 'src/a.tsx:4 eslint-config',
      'src/a.tsx:5 oxlint-disable', 'src/a.tsx:6 ts-ignore', 'src/a.tsx:7 ts-expect-error', 'src/a.tsx:8 biome-ignore',
      'src/b.ts:1 ts-nocheck', 'src/c.css:1 stylelint-disable',
    ]);
  });
  it('approves entries of the allow file, reports entries that approve nothing and invalid entries', () => {
    const dir = project({
      ...SAMPLE,
      '.magik-disables.json': JSON.stringify({
        allow: [
          { path: 'src/b.ts', pattern: '@ts-nocheck', reason: 'generated file' },
          { path: 'src/**', pattern: '/@ts-expect-error: wrong types/', reason: 'upstream typing bug #12' },
          { path: 'src/none.ts', pattern: 'x', reason: 'stale' },
          { path: 'src/a.tsx', pattern: 'eslint-disable' },
        ],
      }),
    });
    const r = scanDisables({ cwd: dir });
    assert.equal(r.allowed.length, 2);
    assert.equal(r.hits.length, 8);
    assert.deepEqual(r.unusedAllow.map((u) => u.path), ['src/none.ts']);
    assert.equal(r.errors.length, 1);
    assert.match(r.errors[0], /non-empty "reason"/);
  });
});

describe('scan-disables CLI', () => {
  it('exits 1 on hits and prints JSON with --json', () => {
    const dir = project(SAMPLE);
    let code = 0;
    let out = '';
    try {
      out = execFileSync(process.execPath, [CLI, '--json', '--no-allow', '--cwd', dir], { encoding: 'utf8' });
    } catch (e) {
      code = e.status;
      out = e.stdout;
    }
    assert.equal(code, 1);
    assert.equal(JSON.parse(out).hits.length, 10);
  });
  it('exits 0 on a clean tree', () => {
    const dir = project({ 'src/a.ts': 'export const a = 1;\n' });
    execFileSync(process.execPath, [CLI, '--cwd', dir], { encoding: 'utf8' });
  });
});
