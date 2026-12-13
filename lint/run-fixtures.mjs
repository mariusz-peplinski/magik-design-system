#!/usr/bin/env node
// Runs every lint layer on lint/fixtures/bad and lint/fixtures/good and checks:
//   1. every seeded violation in bad/ (expected.json, found by its `seed:<id>` marker) is caught by
//      at least one layer, and by at least one of the rules it expects
//   2. good/ is clean in every layer
//   3. oxlint and ESLint report the same magik/* findings (rule, file, line, column)
// and prints a matrix violation x layer, plus oxlint vs ESLint timings.
//
//   node lint/run-fixtures.mjs [--runs N] [--json]
//
// Layers: oxlint (preset), oxlint (agent preset: warnings as errors, denyWarnings), ESLint (preset),
// ESLint (agent preset: noInlineConfig, warnings as errors), stylelint (config), scan-disables. The bins are called directly with node (no npx), each
// with an explicit config. Data is pinned to lint/test-data (MAGIK_LINT_DATA), so results do not
// move while the package gains components.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanDisables } from './scan-disables.mjs';

const LINT = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(LINT, '..');
const FIX = path.join(LINT, 'fixtures');
const BIN = {
  oxlint: path.join(ROOT, 'node_modules', 'oxlint', 'bin', 'oxlint'),
  eslint: path.join(ROOT, 'node_modules', 'eslint', 'bin', 'eslint.js'),
  stylelint: path.join(ROOT, 'node_modules', 'stylelint', 'bin', 'stylelint.mjs'),
};
const ENV = { ...process.env, MAGIK_LINT_DATA: path.join(LINT, 'test-data'), NO_COLOR: '1' };
delete ENV.MAGIK_OXLINT_AGENT;
delete ENV.MAGIK_ESLINT_AGENT;

const argv = process.argv.slice(2);
const RUNS = Number(argv[argv.indexOf('--runs') + 1]) || 5;
const JSON_OUT = argv.includes('--json');

const rel = (file, dir) => path.relative(dir, path.resolve(dir, file)).split(path.sep).join('/');

function run(bin, args, cwd, env = ENV) {
  const t0 = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [bin, ...args], { cwd, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  if (r.error) throw r.error;
  return { stdout: r.stdout, stderr: r.stderr, status: r.status, ms };
}

function parseJson(text, what) {
  const start = text.search(/[[{]/);
  if (start < 0) throw new Error(`${what}: no JSON output\n${text.slice(0, 2000)}`);
  return JSON.parse(text.slice(start));
}

/** oxlint reports byte-based columns; convert to UTF-16 columns like ESLint's. */
function utf16Column(dir, file, line, byteCol) {
  const text = fs.readFileSync(path.join(dir, file), 'utf8').split(/\r?\n/)[line - 1] ?? '';
  return Buffer.from(text, 'utf8').subarray(0, byteCol - 1).toString('utf8').length + 1;
}

const oxRule = (code) => {
  const m = /^([\w-]+)\((.+)\)$/.exec(code ?? '');
  if (!m) return code ?? 'oxlint';
  return m[1] === 'eslint' ? m[2] : `${m[1]}/${m[2]}`;
};

const LAYERS = {
  oxlint(dir, env = ENV) {
    const r = run(BIN.oxlint, ['-c', path.join(FIX, 'oxlint.config.mts'), '--format', 'json', 'src'], dir, env);
    const out = parseJson(r.stdout, 'oxlint');
    const findings = (out.diagnostics ?? []).map((d) => {
      const span = d.labels?.[0]?.span ?? {};
      const file = rel(d.filename, dir);
      return { rule: oxRule(d.code), file, line: span.line, column: span.line ? utf16Column(dir, file, span.line, span.column) : 0, severity: d.severity, message: d.message };
    });
    return { findings, ms: r.ms, status: r.status };
  },
  'oxlint-agent'(dir) {
    const r = LAYERS.oxlint(dir, { ...ENV, MAGIK_OXLINT_AGENT: '1' });
    return { ...r, findings: r.findings.map((f) => ({ ...f, agentExit: r.status })) };
  },
  eslint(dir, env = ENV) {
    const r = run(BIN.eslint, ['-c', path.join(FIX, 'eslint.config.mjs'), '--format', 'json', 'src'], dir, env);
    const out = parseJson(r.stdout, 'eslint');
    const directive = (msg) => (/noInlineConfig/.test(msg) ? 'eslint:inline-config-ignored' : /Unused eslint-disable|unused/i.test(msg) ? 'eslint:unused-disable' : 'eslint:parse');
    const findings = out.flatMap((f) => f.messages.map((m) => ({ rule: m.ruleId ?? directive(m.message), file: rel(f.filePath, dir), line: m.line, column: m.column, severity: m.severity === 2 ? 'error' : 'warning', message: m.message })));
    return { findings, ms: r.ms, status: r.status };
  },
  'eslint-agent'(dir) {
    return LAYERS.eslint(dir, { ...ENV, MAGIK_ESLINT_AGENT: '1' });
  },
  stylelint(dir) {
    if (!fs.globSync('src/**/*.css', { cwd: dir }).length) return { findings: [], ms: 0 };
    const r = run(BIN.stylelint, ['src/**/*.css', '--config', path.join(FIX, 'stylelint.config.mjs'), '--formatter', 'json'], dir);
    const out = parseJson(r.stdout.trim() ? r.stdout : r.stderr, 'stylelint');
    const findings = out.flatMap((f) => [
      ...f.warnings.map((w) => ({ rule: w.rule, file: rel(f.source, dir), line: w.line, column: w.column, severity: w.severity, message: w.text })),
      ...(f.invalidOptionWarnings ?? []).map((w) => ({ rule: 'invalid-option', file: rel(f.source, dir), line: 0, column: 0, severity: 'error', message: w.text })),
    ]);
    return { findings, ms: r.ms };
  },
  'scan-disables'(dir) {
    const t0 = process.hrtime.bigint();
    const r = scanDisables({ cwd: dir, globs: ['src/**/*'], allowFile: null });
    const findings = r.hits.map((h) => ({ rule: 'scan-disables', file: h.file, line: h.line, column: h.column, severity: 'error', message: `${h.kind}: ${h.text}` }));
    return { findings, ms: Number(process.hrtime.bigint() - t0) / 1e6 };
  },
};

function seedLines(dir, seeds) {
  return seeds.map((s) => {
    const lines = fs.readFileSync(path.join(dir, s.file), 'utf8').split(/\r?\n/);
    const re = new RegExp(`seed:${s.id.replace(/[-]/g, '\\-')}(?![\\w-])`);
    const at = lines.findIndex((l) => re.test(l));
    if (at < 0) throw new Error(`marker seed:${s.id} not found in ${s.file}`);
    return { ...s, from: at + 1, to: at + (s.lines ?? 1) };
  });
}

const short = (rule) => rule.replace(/^magik\//, '');

function main() {
  const results = {};
  for (const name of ['bad', 'good']) {
    const dir = path.join(FIX, name);
    results[name] = {};
    for (const [layer, fn] of Object.entries(LAYERS)) results[name][layer] = fn(dir);
  }

  const problems = [];
  const expected = JSON.parse(fs.readFileSync(path.join(FIX, 'bad', 'expected.json'), 'utf8')).seeds;
  const seeds = seedLines(path.join(FIX, 'bad'), expected);
  const layers = Object.keys(LAYERS);

  // 1. matrix
  const rows = seeds.map((s) => {
    const cells = {};
    for (const layer of layers) {
      const hits = results.bad[layer].findings.filter((f) => f.file === s.file && f.line >= s.from && f.line <= s.to);
      cells[layer] = [...new Set(hits.map((h) => h.rule))];
    }
    const all = Object.values(cells).flat();
    const caught = all.length > 0;
    const expectedHit = s.expect.some((e) => all.includes(e));
    if (!caught) problems.push(`seed ${s.id} (${s.violation}) is caught by no layer`);
    else if (!expectedHit) problems.push(`seed ${s.id} is caught, but not by ${s.expect.join(' or ')} (got ${all.join(', ')})`);
    return { seed: s, cells, caught, expectedHit };
  });

  // findings in bad/ on no seed line (informational)
  const seeded = (f) => seeds.some((s) => s.file === f.file && f.line >= s.from && f.line <= s.to);
  const extra = Object.fromEntries(layers.map((l) => [l, results.bad[l].findings.filter((f) => !seeded(f))]));

  // 2. good is clean
  for (const layer of layers) {
    for (const f of results.good[layer].findings) problems.push(`good/ not clean: ${layer} ${f.file}:${f.line}:${f.column} ${f.rule} ${f.message.slice(0, 160)}`);
  }

  // 2b. the agent variants: nothing below error, and the run fails on bad/ and passes on good/
  for (const layer of ['oxlint-agent', 'eslint-agent']) {
    // ESLint's own "has no effect because of noInlineConfig" notice is always a warning (no config
    // raises it); the agent loop runs ESLint with --max-warnings 0
    for (const f of results.bad[layer].findings) if (f.severity !== 'error' && f.rule !== 'eslint:inline-config-ignored') problems.push(`${layer} reports below error: ${f.file}:${f.line} ${f.rule}`);
    if (results.bad[layer].status !== 1) problems.push(`${layer} exit code on bad/ is ${results.bad[layer].status}, expected 1`);
    if (results.good[layer].status !== 0) problems.push(`${layer} exit code on good/ is ${results.good[layer].status}, expected 0`);
  }

  // 3. parity of magik/* between oxlint and ESLint
  const key = (f) => `${f.file}:${f.line}:${f.column} ${f.rule}`;
  const parity = {};
  for (const name of ['bad', 'good']) {
    const ox = new Set(results[name].oxlint.findings.filter((f) => f.rule.startsWith('magik/')).map(key));
    const es = new Set(results[name].eslint.findings.filter((f) => f.rule.startsWith('magik/')).map(key));
    const onlyOx = [...ox].filter((k) => !es.has(k));
    const onlyEs = [...es].filter((k) => !ox.has(k));
    parity[name] = { oxlint: ox.size, eslint: es.size, onlyOx, onlyEs };
    for (const k of onlyOx) problems.push(`parity (${name}): only oxlint reports ${k}`);
    for (const k of onlyEs) problems.push(`parity (${name}): only ESLint reports ${k}`);
  }

  // 4. timings (bins called directly; includes node start-up, as an editor or CI would pay it)
  const timing = {};
  for (const layer of ['oxlint', 'eslint']) {
    const times = [];
    for (let i = 0; i < RUNS; i++) times.push(LAYERS[layer](path.join(FIX, 'bad')).ms);
    times.sort((a, b) => a - b);
    timing[layer] = { runs: RUNS, medianMs: Math.round(times[Math.floor(times.length / 2)]), minMs: Math.round(times[0]), maxMs: Math.round(times[times.length - 1]) };
  }

  if (JSON_OUT) {
    console.log(JSON.stringify({ rows: rows.map((r) => ({ id: r.seed.id, violation: r.seed.violation, cells: r.cells })), parity, timing, extra, problems }, null, 2));
    return problems.length ? 1 : 0;
  }

  // print the matrix: X = caught by that layer, . = not; then the rules that reported it
  const seedW = Math.max(...seeds.map((s) => s.id.length), 4);
  const colW = layers.map((l) => Math.max(l.length, 3));
  console.log(`\nlint/fixtures/bad: ${seeds.length} seeded violations x ${layers.length} layers (X = caught, . = not caught by that layer)\n`);
  console.log(`${'seed'.padEnd(seedW)}  ${layers.map((l, i) => l.padEnd(colW[i])).join('  ')}  rules that reported it`);
  console.log(`${'-'.repeat(seedW)}  ${colW.map((w) => '-'.repeat(w)).join('  ')}  ${'-'.repeat(22)}`);
  for (const r of rows) {
    const mark = r.caught ? (r.expectedHit ? '' : '  (! not by an expected rule)') : '  MISSED';
    const rules = [...new Set(layers.flatMap((l) => r.cells[l]))].map(short).join(', ');
    console.log(`${r.seed.id.padEnd(seedW)}  ${layers.map((l, i) => (r.cells[l].length ? 'X' : '.').padEnd(colW[i])).join('  ')}  ${rules}${mark}`);
  }
  const caughtBy = Object.fromEntries(layers.map((l) => [l, rows.filter((r) => r.cells[l].length).length]));
  console.log(`\ncaught per layer: ${layers.map((l) => `${l} ${caughtBy[l]}/${seeds.length}`).join(', ')}`);
  console.log(`caught by at least one layer: ${rows.filter((r) => r.caught).length}/${seeds.length}; by an expected rule: ${rows.filter((r) => r.expectedHit).length}/${seeds.length}`);
  console.log(`findings in bad/ outside seeded lines: ${layers.map((l) => `${l} ${extra[l].length}`).join(', ')}`);
  for (const l of layers) for (const f of extra[l]) console.log(`  ${l}: ${f.file}:${f.line}:${f.column} ${f.rule} ${f.message.slice(0, 120)}`);
  console.log(`\ngood/: ${layers.map((l) => `${l} ${results.good[l].findings.length}`).join(', ')} findings`);
  console.log(`parity magik/* oxlint vs ESLint: bad ${parity.bad.oxlint} vs ${parity.bad.eslint}, good ${parity.good.oxlint} vs ${parity.good.eslint}; differences ${parity.bad.onlyOx.length + parity.bad.onlyEs.length + parity.good.onlyOx.length + parity.good.onlyEs.length}`);
  console.log(`timing on bad/ (median of ${RUNS}, wall clock incl. node start-up): oxlint ${timing.oxlint.medianMs} ms (${timing.oxlint.minMs}-${timing.oxlint.maxMs}), ESLint ${timing.eslint.medianMs} ms (${timing.eslint.minMs}-${timing.eslint.maxMs})`);
  console.log('\nNot evaluated by any layer: colour contrast (a low-contrast pair is caught only as raw colours), hand edits to the installed package files (node_modules/magik-design-system/css), styles set at run time, class names built from values the linters cannot resolve, CSS inside .html files.');
  if (problems.length) {
    console.log(`\nFAIL (${problems.length})`);
    for (const p of problems) console.log(`  ${p}`);
    return 1;
  }
  console.log('\nOK');
  return 0;
}

process.exitCode = main();
