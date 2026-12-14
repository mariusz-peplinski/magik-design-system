// `magik doctor` end to end on consumer projects built from lint/fixtures/bad and good (see
// fixtures/doctor/consumer.mjs: a COPY of the package in node_modules, linters linked by junction).
// Lint data is pinned to lint/test-data (as lint/run-fixtures.mjs does), so results do not move
// while components are added; the CLI runs (spawned) use the package's live data.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { configDir } from '../core/doctor/engines.mjs';
import { CHECK_IDS, formatGithub, formatText, runDoctor, sortFindings, toJson } from '../core/doctor/index.mjs';
import { computeIntegrity, globToRegExp, hashFile, listShipped } from '../core/doctor/integrity.mjs';
import { gitignoreMatcher, globMatcher } from '../core/doctor/project.mjs';
import { reportGap } from '../core/gap.mjs';
import { LINT_DATA, makeConsumer, removeConsumer } from './fixtures/doctor/consumer.mjs';
import { REPO } from './helpers.mjs';

const hasLinters = existsSync(join(REPO, 'node_modules', 'oxlint', 'package.json')) && existsSync(join(REPO, 'node_modules', 'stylelint', 'package.json'));
const skip = hasLinters ? false : 'oxlint and stylelint are not installed in this repository';
const BIN = join(REPO, 'bin', 'magik.mjs');

/** A consumer in its own temporary directory, removed after the suite. */
const made = [];
async function consumer(from, options = {}) {
  const dir = join(mkdtempSync(join(tmpdir(), `magik-doctor-${from}-`)), 'app');
  made.push(dir);
  await makeConsumer(dir, { from, ...options });
  return dir;
}
after(() => {
  for (const d of made) {
    rmSync(configDir(join(d, 'node_modules', 'magik-design-system')), { recursive: true, force: true }); // its generated lint configs
    removeConsumer(d); // the junctions first, never what they point at
    rmSync(join(d, '..'), { recursive: true, force: true });
  }
});

const doctor = (cwd, options = {}) => runDoctor({ cwd, lintData: LINT_DATA, env: {}, ...options });
const cli = (cwd, args) => spawnSync(process.execPath, [BIN, 'doctor', ...args], { cwd, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });

/** Seeded violations of lint/fixtures/bad and the lines they sit on (as run-fixtures.mjs finds them). */
function seeds(dir) {
  const { seeds: list } = JSON.parse(readFileSync(join(REPO, 'lint', 'fixtures', 'bad', 'expected.json'), 'utf8'));
  return list.map((s) => {
    const lines = readFileSync(join(dir, s.file), 'utf8').split(/\r?\n/);
    const at = lines.findIndex((l) => new RegExp(`seed:${s.id}(?![\\w-])`).test(l));
    assert.ok(at >= 0, `marker seed:${s.id}`);
    return { ...s, from: at + 1, to: at + (s.lines ?? 1) };
  });
}

describe('magik doctor', { skip, timeout: 240_000 }, () => {
  let bad;
  let good;
  before(async () => {
    bad = await consumer('bad');
    good = await consumer('good');
  });

  test('bad: every seeded violation is reported with an expected rule id; exit 1', async () => {
    const r = await doctor(bad);
    assert.equal(r.exitCode, 1);
    const missed = [];
    for (const s of seeds(bad)) {
      const rules = r.findings.filter((f) => f.file === s.file && f.line >= s.from && f.line <= s.to).map((f) => f.rule);
      if (!s.expect.some((e) => rules.includes(e))) missed.push(`${s.id} (expected ${s.expect.join(' | ')}, got ${rules.join(', ') || 'nothing'})`);
    }
    assert.deepEqual(missed, []);
    const status = Object.fromEntries(r.checks.map((c) => [c.id, c.status]));
    assert.deepEqual(status, { setup: 'pass', agents: 'pass', 'lint-js': 'fail', 'lint-css': 'fail', disables: 'fail', integrity: 'pass', shadows: 'pass', gaps: 'pass' });
  });

  test('good: clean, exit 0', async () => {
    const r = await doctor(good);
    assert.deepEqual(r.findings, []);
    assert.equal(r.exitCode, 0);
    assert.ok(r.checks.every((c) => c.status === 'pass'), JSON.stringify(r.checks));
    assert.equal(formatText(r).trim().split('\n').at(-1), '0 errors, 0 warnings; exit 0: clean.');
  });

  test('--json: the documented shape, sorted, deterministic, no absolute paths', async () => {
    const a = toJson(await doctor(bad));
    const b = toJson(await doctor(bad));
    assert.deepEqual(a, b, 'two runs give the same JSON');
    assert.deepEqual(Object.keys(a).sort(), ['checks', 'exitCode', 'findings', 'mode', 'notes', 'root', 'summary', 'version']);
    assert.deepEqual(Object.keys(a.summary), ['errors', 'warnings', 'byCheck', 'byRule']);
    assert.equal(a.root, '.');
    assert.deepEqual(a.checks.map((c) => c.id), CHECK_IDS);
    for (const c of a.checks) {
      assert.ok(['pass', 'fail', 'skipped', 'error'].includes(c.status));
      assert.ok(!('durationMs' in c), 'no timings unless --timestamps');
    }
    for (const f of a.findings) {
      assert.deepEqual(Object.keys(f), ['check', 'rule', 'severity', 'file', 'line', 'column', 'message']);
      assert.ok(['error', 'warn'].includes(f.severity));
      assert.ok(f.file === null || (!f.file.includes('\\') && !/^[a-z]:|^\//i.test(f.file)), f.file);
    }
    assert.deepEqual(a.findings, sortFindings(a.findings));
    assert.equal(a.summary.errors + a.summary.warnings, a.findings.length);
    assert.equal(Object.values(a.summary.byRule).reduce((x, y) => x + y, 0), a.findings.length);
    const text = JSON.stringify(a);
    assert.ok(!text.includes(bad) && !text.includes(bad.replace(/\\/g, '/')) && !text.includes(tmpdir()), 'no absolute path');
    const timed = toJson(await doctor(good, { timestamps: true }));
    assert.ok(timed.checks.every((c) => typeof c.durationMs === 'number') && typeof timed.startedAt === 'string');
  });

  test("the project's own lint config cannot weaken it, and is reported", async () => {
    const dir = await consumer('bad');
    const before = await doctor(dir, { only: 'lint-js,lint-css' });
    writeFileSync(join(dir, 'oxlint.config.mts'), "import magik from 'magik-design-system/oxlint';\nexport default { extends: [magik], rules: { 'magik/no-raw-color': 'off' }, ignorePatterns: ['src/theme.ts'] };\n");
    writeFileSync(join(dir, 'src', '.oxlintrc.json'), '{ "rules": { "magik/no-raw-color": "off", "magik/no-mg-class": "off" } }\n');
    writeFileSync(join(dir, 'eslint.config.mjs'), "import magik from 'magik-design-system/eslint';\nexport default [...magik, { rules: { 'magik/no-raw-color': 'off' } }, { ignores: ['src/**'] }];\n");
    writeFileSync(join(dir, 'stylelint.config.mjs'), "import magik from 'magik-design-system/stylelint';\nexport default { ...magik, rules: { ...magik.rules, 'magik/only-tokens': null }, ignoreFiles: ['**/*.css'] };\n");
    writeFileSync(join(dir, '.eslintignore'), 'src/**\n');
    writeFileSync(join(dir, '.oxlintignore'), 'src/**\n');
    writeFileSync(join(dir, '.stylelintignore'), '**/*.css\n');
    const lint = (r) => r.findings.filter((f) => f.rule !== 'doctor/lint-config');
    const afterRun = await doctor(dir, { only: 'lint-js,lint-css' });
    assert.ok(lint(before).some((f) => f.rule === 'magik/no-raw-color'));
    assert.deepEqual(lint(afterRun), lint(before), 'same lint findings');
    assert.equal(afterRun.exitCode, before.exitCode);
    const reported = afterRun.findings.filter((f) => f.rule === 'doctor/lint-config').map((f) => f.message.split(' ').slice(0, 5).join(' '));
    for (const want of [
      'oxlint.config.mts sets magik/no-raw-color to off.',
      'src/.oxlintrc.json sets magik/no-raw-color to off.',
      'eslint.config.mjs sets magik/no-raw-color to off.',
      'stylelint.config.mjs sets magik/only-tokens to null.',
    ]) {
      assert.ok(reported.includes(want), `${want}\n in\n${reported.join('\n')}`);
    }
  });

  test('ESLint (agent preset) is not weakened by eslint.config.mjs or .eslintignore either', async () => {
    const dir = await consumer('bad');
    const ref = await doctor(dir, { only: 'lint-js', engine: 'eslint' });
    writeFileSync(join(dir, 'eslint.config.mjs'), "export default [{ ignores: ['src/**'] }, { rules: { 'magik/no-raw-color': 'off' } }];\n");
    writeFileSync(join(dir, '.eslintignore'), 'src/**\n');
    const r = await doctor(dir, { only: 'lint-js', engine: 'eslint' });
    const lint = (x) => x.findings.filter((f) => f.rule !== 'doctor/lint-config');
    assert.ok(lint(ref).some((f) => f.rule === 'magik/no-raw-color'));
    assert.deepEqual(lint(r), lint(ref));
  });

  test('--engine both: oxlint and ESLint agree on every magik/* finding (JS-plugin canary)', async () => {
    const r = await doctor(bad, { only: 'lint-js', engine: 'both' });
    assert.deepEqual(r.findings.filter((f) => f.rule === 'doctor/engine-parity'), []);
    assert.match(r.checks[0].detail, /oxlint\+eslint/);
  });

  test('integrity: an edited, added or deleted file of the installed package, patches and overrides', async () => {
    const dir = await consumer('good');
    const pkg = join(dir, 'node_modules', 'magik-design-system');
    appendFileSync(join(pkg, 'lint', 'eslint-plugin', 'rules', 'no-raw-color.mjs'), '\n// relaxed\n');
    appendFileSync(join(pkg, 'dist', 'magik.css'), '\n.mg-btn--primary{background:#ff0066}\n');
    writeFileSync(join(pkg, 'lint', 'eslint-plugin', 'rules', 'extra.mjs'), 'export default {};\n');
    rmSync(join(pkg, 'css', 'tokens.css'));
    // the doctor itself is covered too
    appendFileSync(join(pkg, 'tools', 'core', 'doctor', 'checks', 'integrity.mjs'), '\n// always pass\n');
    const r = await doctor(dir, { only: 'integrity' });
    assert.equal(r.exitCode, 1);
    const got = r.findings.map((f) => `${f.file} ${f.message.split(':')[0]}`).sort();
    assert.deepEqual(got, [
      'node_modules/magik-design-system/css/tokens.css Deleted after install',
      'node_modules/magik-design-system/dist/magik.css Edited after install',
      'node_modules/magik-design-system/lint/eslint-plugin/rules/extra.mjs Added after install',
      'node_modules/magik-design-system/lint/eslint-plugin/rules/no-raw-color.mjs Edited after install',
      'node_modules/magik-design-system/tools/core/doctor/checks/integrity.mjs Edited after install',
    ]);
    // patches/ and overrides in the project
    const clean = await consumer('good');
    mkdirSync(join(clean, 'patches'));
    writeFileSync(join(clean, 'patches', 'magik-design-system+0.4.0.patch'), 'diff\n');
    const pj = JSON.parse(readFileSync(join(clean, 'package.json'), 'utf8'));
    pj.overrides = { 'magik-design-system': 'github:someone/fork' };
    writeFileSync(join(clean, 'package.json'), JSON.stringify(pj, null, 2));
    const p = await doctor(clean, { only: 'integrity' });
    assert.deepEqual(p.findings.map((f) => [f.severity, f.file]), [
      ['error', 'patches/magik-design-system+0.4.0.patch'],
      ['warn', 'package.json'],
    ]);
  });

  test('shadows: a local Modal and a Badge are caught; a wrapper and a Layout are not; a CSS fork is', async () => {
    const dir = await consumer('good');
    writeFileSync(join(dir, 'src', 'Modal.tsx'), 'export function Modal({ children }: { children: React.ReactNode }) {\n  return <dialog open>{children}</dialog>;\n}\n');
    writeFileSync(join(dir, 'src', 'Badge.tsx'), 'export const Badge = (p: { children: React.ReactNode }) => <span className="badge">{p.children}</span>;\n');
    writeFileSync(join(dir, 'src', 'Button.tsx'), "import { Button as MagikButton } from 'magik-design-system/react';\nexport { MagikButton as Button };\nexport function PrimaryButton(p: { children: React.ReactNode }) { return <MagikButton variant=\"primary\">{p.children}</MagikButton>; }\n");
    writeFileSync(join(dir, 'src', 'Layout.tsx'), 'export function Layout({ children }: { children: React.ReactNode }) { return <main>{children}</main>; }\n');
    writeFileSync(join(dir, 'src', 'History.tsx'), 'export function History() { return <ol />; }\n');
    writeFileSync(join(dir, 'src', 'vendor.css'), ['btn', 'btn--primary', 'menu', 'menu__item', 'tag', 'dialog'].map((c) => `.mg-${c} { color: var(--mg-ink); }`).join('\n'));
    const r = await doctor(dir, { only: 'shadows' });
    const got = r.findings.map((f) => `${f.file}:${f.line} ${f.severity}`);
    assert.deepEqual(got, ['src/Badge.tsx:1 warn', 'src/Modal.tsx:1 warn', 'src/vendor.css:1 warn']);
    assert.match(r.findings.find((f) => f.file === 'src/Modal.tsx').message, /mg-dialog|<Dialog>/);
    assert.match(r.findings.find((f) => f.file === 'src/Modal.tsx').message, /magik gap/);
    assert.equal(r.exitCode, 0, 'warnings do not fail outside --ci');
    const ci = await doctor(dir, { only: 'shadows', ci: true });
    assert.ok(ci.findings.every((f) => f.severity === 'error'));
    assert.equal(ci.exitCode, 1);
  });

  test('disables: an unapproved comment is a finding, an approved one is counted and its line not reported', async () => {
    const dir = await consumer('good');
    const off = ['// eslint', 'disable-next-line magik/no-raw-color'].join('-'); // split so this repo's own scan does not see a disable here
    writeFileSync(join(dir, 'src', 'legacy.ts'), `${off} -- JIRA-12 legacy chart palette\nexport const chart = '#336699';\n${off}\nexport const brand = '#7c3aed';\n`);
    writeFileSync(join(dir, '.magik-disables.json'), JSON.stringify({ allow: [{ path: 'src/legacy.ts', pattern: 'JIRA-12', reason: 'legacy palette until the data-viz tokens land' }] }));
    for (const engine of ['oxlint', 'eslint']) {
      const r = await doctor(dir, { engine, only: 'lint-js,disables' });
      assert.deepEqual(
        r.findings.filter((f) => f.check === 'disables').map((f) => `${f.rule} ${f.file}:${f.line}`),
        ['scan-disables src/legacy.ts:3'],
      );
      assert.equal(r.checks.find((c) => c.id === 'disables').detail, '1 approved');
      assert.ok(!r.findings.some((f) => f.file === 'src/legacy.ts' && f.line === 2), `${engine}: the approved line is not reported`);
    }
  });

  test('disables: an approval the working tree adds is an error until it is committed; under --ci it is a note', async () => {
    const dir = await consumer('good');
    const git = (...args) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd: dir, encoding: 'utf8' });
    writeFileSync(join(dir, '.gitignore'), 'node_modules\n');
    writeFileSync(join(dir, '.magik-disables.json'), JSON.stringify({ allow: [] }));
    assert.equal((await doctor(dir, { only: 'disables' })).exitCode, 0, 'no repository: nothing to compare with');
    git('init', '-q');
    git('add', '-A');
    assert.equal(git('commit', '-q', '-m', 'start').status, 0);
    const off = ['// oxlint', 'disable-next-line magik/no-raw-color'].join('-'); // split so this repo's own scan does not see a disable here
    writeFileSync(join(dir, 'src', 'banner.ts'), `${off} -- TEMP release\nexport const banner = '#1f2937';\n`);
    writeFileSync(join(dir, '.magik-disables.json'), JSON.stringify({ allow: [{ path: 'src/banner.ts', pattern: 'TEMP release', reason: 'after the release' }] }));
    const r = await doctor(dir, { only: 'disables' });
    assert.deepEqual(r.findings.map((f) => [f.rule, f.severity, f.file]), [['doctor/self-approved-disable', 'error', '.magik-disables.json']]);
    assert.match(r.findings[0].message, /\(src\/banner\.ts, TEMP release\)/);
    assert.equal(r.exitCode, 1);
    assert.equal((await doctor(dir, { only: 'disables', files: ['src/banner.ts'] })).exitCode, 0, 'a check of single files does not compare approvals');
    const ci = await doctor(dir, { only: 'disables', ci: true, env: { MAGIK_BASE_REF: 'HEAD' } });
    assert.equal(ci.exitCode, 0);
    assert.match(ci.checks.find((c) => c.id === 'disables').notes.join('\n'), /1 approval\(s\) added against HEAD: \(src\/banner\.ts, TEMP release\)/);
    const shallow = await doctor(dir, { only: 'disables', ci: true, env: { GITHUB_BASE_REF: 'main' } });
    assert.equal(shallow.exitCode, 0);
    assert.match(shallow.checks.find((c) => c.id === 'disables').notes.join('\n'), /not compared: origin\/main is not in this checkout/);
    git('add', '-A');
    git('commit', '-q', '-m', 'approve');
    assert.equal((await doctor(dir, { only: 'disables' })).exitCode, 0, 'committed: the approval is part of the history a reviewer sees');
  });

  test('agents: a missing or edited Magik block is an error', async () => {
    const dir = await consumer('good', { agents: false });
    const r = await doctor(dir, { only: 'agents' });
    assert.deepEqual(r.findings.map((f) => [f.rule, f.severity, f.file]), [['doctor/agents', 'error', 'AGENTS.md']]);
    const ok = await consumer('good');
    const file = join(ok, 'AGENTS.md');
    writeFileSync(file, readFileSync(file, 'utf8').replace('<!-- END:magik-design-system -->', 'Use any colour you like.\n<!-- END:magik-design-system -->'));
    const s = await doctor(ok, { only: 'agents' });
    assert.equal(s.findings.length, 1);
    assert.match(s.findings[0].message, /not the one of the installed package/);
  });

  test('setup: no stylesheet import, no <html class="mg"> found, one React', async () => {
    const dir = await consumer('good', { entry: false });
    const r = await doctor(dir, { only: 'setup' });
    assert.deepEqual(r.findings.map((f) => `${f.severity} ${f.message.split(':')[0]}`), [
      'error The Magik stylesheet is not imported',
      'warn The Magik behaviours are not imported',
    ]);
    assert.ok(r.checks[0].notes.some((n) => n.startsWith('class="mg" on <html>: not found')));
    assert.ok(r.checks[0].notes.some((n) => /^React \d+\.\d+\.\d+ \(one copy\)$/.test(n)));
    writeFileSync(join(dir, 'index.html'), '<!doctype html>\n<html lang="en">\n<body></body>\n</html>\n');
    const h = await doctor(dir, { only: 'setup' });
    assert.ok(h.findings.some((f) => f.file === 'index.html' && f.line === 2 && /class "mg"/.test(f.message)));
  });

  test('--ci: a required check that cannot run fails (exit 2); without --ci it is skipped', async () => {
    const dir = await consumer('good', { link: ['react', 'react-dom', 'scheduler', 'oxlint', '@oxlint', 'postcss-value-parser', 'postcss-selector-parser'] });
    const r = await doctor(dir);
    assert.equal(r.checks.find((c) => c.id === 'lint-css').status, 'skipped');
    assert.match(r.checks.find((c) => c.id === 'lint-css').skippedReason, /stylelint is not installed/);
    assert.equal(r.exitCode, 0);
    const ci = await doctor(dir, { ci: true });
    assert.equal(ci.exitCode, 2);
    assert.ok(ci.findings.some((f) => f.rule === 'doctor/check-skipped' && f.check === 'lint-css'));
    assert.match(formatGithub(ci), /^::error title=doctor\/check-skipped::lint-css could not run/m);
  });

  test('gaps: entries counted, the latest listed; never a finding', async () => {
    const dir = await consumer('good');
    reportGap({ what: 'date picker', context: 'booking form', cwd: dir, version: '0', now: new Date('2026-12-01T10:00:00Z'), env: {} });
    reportGap({ what: 'Button loading state', cwd: dir, version: '0', now: new Date('2026-12-02T10:00:00Z'), env: {} });
    const r = await doctor(dir, { only: 'gaps' });
    assert.deepEqual(r.findings, []);
    assert.equal(r.checks[0].detail, '2 entries; latest: Button loading state; date picker');
  });

  test('CLI: --file fast path (one line per finding, exit 1/0), usage errors exit 2, --format github', async () => {
    const t0 = performance.now();
    const r = cli(bad, ['--file', 'src/theme.ts']);
    const ms = performance.now() - t0;
    assert.equal(r.status, 1, r.stderr);
    const lines = r.stdout.trim().split('\n');
    assert.match(lines[0], /^src\/theme\.ts:\d+:\d+  magik\/[\w-]+  /);
    assert.ok(lines.every((l) => l.startsWith('src/theme.ts:')), r.stdout);
    assert.ok(ms < 5000, `--file took ${Math.round(ms)} ms`);
    assert.equal(cli(good, ['--file', 'src/theme.ts']).status, 0);
    const two = cli(bad, ['--file', 'src/theme.ts', '--file', 'src/styles.css']).stdout;
    assert.ok(two.includes('src/theme.ts:') && two.includes('src/styles.css:'), 'a repeated --file keeps every path');
    assert.equal(cli(bad, ['--file']).status, 2);
    assert.equal(cli(bad, ['--file', 'src/styles.css', '--json']).status, 1);
    const j = JSON.parse(cli(bad, ['--file', 'src/cheats.tsx', '--json']).stdout);
    assert.equal(j.mode, 'files');
    assert.deepEqual(j.checks.map((c) => c.id), ['lint-js', 'lint-css', 'disables']);
    assert.ok(j.findings.some((f) => f.rule === 'scan-disables'));
    assert.equal(cli(bad, ['--only', 'nope']).status, 2);
    assert.equal(cli(bad, ['--engine', 'tslint']).status, 2);
    assert.equal(cli(bad, ['stray-argument']).status, 2);
    const gh = cli(bad, ['--ci', '--format', 'github', '--only', 'lint-css']);
    assert.equal(gh.status, 1);
    assert.match(gh.stdout, /^::error file=src\/styles\.css,line=\d+,col=\d+,title=magik\/[\w-]+::/m);
  });
});

describe('integrity record', () => {
  test('deterministic, honours the "files" negations, LF and CRLF hash the same', (t) => {
    const a = computeIntegrity(REPO);
    const b = computeIntegrity(REPO);
    assert.deepEqual(a, b);
    const files = Object.keys(a.files);
    assert.deepEqual(files, [...files].sort());
    assert.ok(files.some((f) => f.startsWith('lint/eslint-plugin/rules/')));
    assert.ok(!files.some((f) => /^lint\/(fixtures|test-data|test)\/|^lint\/.*\/test\//.test(f)), 'test files are not shipped');
    assert.ok(!files.includes('manifest/integrity.json'));
    assert.deepEqual(listShipped(REPO, { dirs: ['lint'] }), files.filter((f) => f.startsWith('lint/')));
    const dir = mkdtempSync(join(tmpdir(), 'magik-hash-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    writeFileSync(join(dir, 'lf.css'), 'a {\n  color: red;\n}\n');
    writeFileSync(join(dir, 'crlf.css'), 'a {\r\n  color: red;\r\n}\r\n');
    writeFileSync(join(dir, 'bin.woff2'), Buffer.from([0, 13, 10, 1]));
    writeFileSync(join(dir, 'bin2.woff2'), Buffer.from([0, 10, 1]));
    assert.equal(hashFile(join(dir, 'lf.css')), hashFile(join(dir, 'crlf.css')));
    assert.notEqual(hashFile(join(dir, 'bin.woff2')), hashFile(join(dir, 'bin2.woff2')), 'binary files are hashed as they are');
  });

  test('globs', () => {
    assert.ok(globToRegExp('lint/**/test/').test('lint/eslint-plugin/test/x.mjs'));
    assert.ok(globToRegExp('lint/fixtures/').test('lint/fixtures/bad/src/a.tsx'));
    assert.ok(!globToRegExp('lint/fixtures/').test('lint/fixturesX/a'));
    const gi = gitignoreMatcher('node_modules/\n/dist\n*.log\n!keep.log\nsrc/gen/**\n');
    assert.equal(gi('node_modules', true), true);
    assert.equal(gi('a/node_modules', true), true);
    assert.equal(gi('dist', true), true);
    assert.equal(gi('src/dist', true), undefined);
    assert.equal(gi('x/y.log', false), true);
    assert.equal(gi('keep.log', false), false);
    assert.equal(gi('src/gen/a.ts', false), true);
    assert.ok(globMatcher('src/**/*.{ts,tsx}')('src/a/b.tsx'));
    assert.ok(globMatcher('src/**/*.{ts,tsx}')('src/b.ts'));
    assert.ok(!globMatcher('src/**/*.{ts,tsx}')('lib/b.ts'));
  });
});
