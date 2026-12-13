// `magik doctor`: every deterministic Magik check of a consumer project in one run, with one
// result shape for agents, CI and evaluation harnesses. The rules come from the INSTALLED package
// (its agent lint presets, its manifest, its integrity record), never from files of the project:
// the project's own lint config is reported on, and cannot make the run pass.
//
//   const r = await runDoctor({ cwd, only, skip, files, changed, since, engine, ci, globs });
//   r.exitCode  0 clean | 1 findings | 2 usage or environment error (a check crashed; under --ci a
//               required check was skipped)
//
// The MCP tool magik_validate and the edit hooks call this in-process or through the CLI.
import { relative } from 'node:path';
import { PKG_ROOT } from '../data.mjs';
import { UsageError } from '../tokens.mjs';
import { childEnv } from './engines.mjs';
import { changedFiles, CSS_EXT, findRoot, ignoreOf, jsSources, LINT_JS_EXT, normaliseFiles, resolveMagik, walkProject } from './project.mjs';
import { agentsCheck } from './checks/agents.mjs';
import { approvedLines, disablesCheck, scan } from './checks/disables.mjs';
import { gapsCheck } from './checks/gaps.mjs';
import { integrityCheck } from './checks/integrity.mjs';
import { lintCssCheck, lintJsCheck } from './checks/lint.mjs';
import { setupCheck } from './checks/setup.mjs';
import { shadowsCheck } from './checks/shadows.mjs';

/** Checks of a consumer's code that do not apply in the design-system repository itself. */
const SELF_EXEMPT = new Set(['lint-js', 'lint-css', 'shadows']);
const SELF_REASON = "this is magik-design-system itself: the consumer rules do not apply to its own source (its lint is `npm run lint`)";

/** The checks, in report order. required: under --ci, skipped means failed. */
export const CHECKS = [
  { id: 'setup', required: true, run: setupCheck, summary: 'package installed, stylesheet and behaviours imported once, class="mg" on <html>, one React' },
  { id: 'agents', required: true, run: agentsCheck, summary: 'the Magik block in AGENTS.md is present and current (magik init)' },
  { id: 'lint-js', required: true, run: lintJsCheck, files: true, summary: 'oxlint (or ESLint) with the package agent preset over the project source' },
  { id: 'lint-css', required: true, run: lintCssCheck, files: true, summary: 'stylelint with the package config over every .css file' },
  { id: 'disables', required: true, run: disablesCheck, files: true, summary: 'every disable comment approved in .magik-disables.json' },
  { id: 'integrity', required: true, run: integrityCheck, summary: 'the installed package is unedited and not patched or redirected' },
  { id: 'shadows', required: true, run: shadowsCheck, summary: 'no one-off look-alikes of Magik components or forks of its CSS' },
  { id: 'gaps', required: false, run: gapsCheck, summary: 'MAGIK-GAPS.md entries (informational)' },
];
export const CHECK_IDS = CHECKS.map((c) => c.id);
export const ENGINES = ['auto', 'oxlint', 'eslint', 'both'];

/**
 * @typedef {{ check: string, rule: string, severity: 'error'|'warn', file: string | null, line: number | null,
 *   column: number | null, message: string }} Finding
 * @typedef {{ id: string, status: 'pass'|'fail'|'skipped'|'error', durationMs?: number, skippedReason?: string,
 *   error?: string, notes: string[], detail?: string }} CheckResult
 * @typedef {{ root: string, cwd: string, mode: 'full'|'files', pkg: ReturnType<typeof resolveMagik>, engineRoot: string,
 *   files: string[], targets: string[], prunedDirs: string[], js: ReturnType<typeof jsSources>, css: string[],
 *   env: Record<string, string | undefined>, childEnv: Record<string, string | undefined>,
 *   opts: { engine: string, ci: boolean, lintData?: string }, disables: Promise<any>, approved: Promise<Map<string, Set<number>>>,
 *   timings: Record<string, number> }} Context
 */

const list = (v) => (v === undefined || v === null || v === false ? [] : (Array.isArray(v) ? v : [v]).flatMap((s) => String(s).split(',')).map((s) => s.trim()).filter(Boolean));

/** Stable order of findings: errors first, then check order, rule, file, line, column, message. */
export function sortFindings(findings) {
  const sev = (s) => (s === 'error' ? 0 : 1);
  const ord = (c) => CHECK_IDS.indexOf(c);
  return [...findings].sort(
    (a, b) =>
      sev(a.severity) - sev(b.severity) ||
      ord(a.check) - ord(b.check) ||
      a.rule.localeCompare(b.rule) ||
      String(a.file ?? '').localeCompare(String(b.file ?? '')) ||
      (a.line ?? 0) - (b.line ?? 0) ||
      (a.column ?? 0) - (b.column ?? 0) ||
      a.message.localeCompare(b.message),
  );
}

const sorted = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));

/**
 * Run the checks.
 * @param {{ cwd?: string, baseDir?: string, only?: string|string[], skip?: string|string[], files?: string[],
 *   changed?: boolean, since?: string, engine?: string, ci?: boolean, globs?: string|string[], lintData?: string,
 *   env?: Record<string, string | undefined>, engineRoot?: string, timestamps?: boolean }} [options]
 */
export async function runDoctor(options = {}) {
  const t0 = performance.now();
  const startedAt = new Date();
  const cwd = options.cwd ?? process.cwd();
  const env = options.env ?? process.env;
  const engine = options.engine ?? 'auto';
  if (!ENGINES.includes(engine)) throw new UsageError(`--engine takes ${ENGINES.filter((e) => e !== 'auto').join(', ')} (default: oxlint, ESLint when oxlint is not installed).`);
  const only = list(options.only);
  const skip = list(options.skip);
  for (const id of [...only, ...skip]) if (!CHECK_IDS.includes(id)) throw new UsageError(`Unknown check "${id}". Checks: ${CHECK_IDS.join(', ')}.`);
  const fileArgs = list(options.files);
  if (options.since && !options.changed) throw new UsageError('--since needs --changed.');
  if (fileArgs.length && options.changed) throw new UsageError('--file and --changed do not go together.');

  const root = findRoot(cwd);
  const engineRoot = options.engineRoot ?? PKG_ROOT;
  // pkgRoot: lint against this package (magik_validate checks a snippet in a temporary directory
  // with the presets of the project's installed package)
  const pkg = options.pkgRoot ? { ...resolveMagik(options.pkgRoot, engineRoot), pkgRoot: options.pkgRoot, how: 'installed' } : resolveMagik(root, engineRoot);
  const ignore = ignoreOf(root);
  const mode = fileArgs.length || options.changed ? 'files' : 'full';
  const notes = [];

  let files = [];
  let targets = [];
  let prunedDirs = [];
  if (mode === 'files') {
    const given = options.changed ? changedFiles(root, options.since) : fileArgs;
    const n = normaliseFiles(root, cwd, given, ignore);
    targets = n.files;
    files = targets;
    if (n.dropped.length) notes.push(`not checked: ${n.dropped.join(', ')}`);
  } else {
    const w = walkProject(root, ignore);
    files = w.files;
    prunedDirs = w.prunedDirs;
  }
  const js = mode === 'full' ? jsSources(files, list(options.globs)) : { files: targets.filter((f) => LINT_JS_EXT.test(f)), roots: [], left: {} };
  const css = files.filter((f) => CSS_EXT.test(f));

  const selected = CHECKS.filter((c) => (mode === 'full' || c.files) && (!only.length || only.includes(c.id)) && !skip.includes(c.id));
  if (!selected.length) throw new UsageError('No check left to run: --only/--skip removed every check (with --file/--changed only lint-js, lint-css and disables run).');

  /** @type {Context} */
  const ctx = {
    root,
    cwd,
    mode,
    pkg,
    engineRoot,
    files,
    targets,
    prunedDirs,
    js,
    css,
    env,
    childEnv: childEnv(env, options.lintData),
    opts: { engine, ci: Boolean(options.ci), lintData: options.lintData },
    timings: {},
    disables: Promise.resolve(),
    approved: Promise.resolve(new Map()),
  };
  // the disable scan feeds three checks; it starts first and is awaited where needed
  const needScan = selected.some((c) => ['lint-js', 'lint-css', 'disables'].includes(c.id));
  ctx.disables = needScan
    ? scan({ root, pkgRoot: pkg.pkgRoot, files: mode === 'files' ? targets : undefined, fileSet: new Set(files), prunedDirs })
    : Promise.resolve({ hits: [], allowed: [], unusedAllow: [], errors: [], files: 0 });
  ctx.approved = ctx.disables.then((r) => approvedLines(root, r.allowed)).catch(() => new Map());
  ctx.disables.catch(() => {});

  const results = await Promise.all(
    selected.map(async (c) => {
      const t = performance.now();
      let r;
      try {
        if (mode === 'files' && !targets.length) r = { findings: [], notes: ['no file to check'], detail: 'no files' };
        else if (pkg.how === 'self' && SELF_EXEMPT.has(c.id)) r = { skippedReason: SELF_REASON, notApplicable: true, findings: [], notes: [] };
        else r = await c.run(ctx);
      } catch (e) {
        r = { error: e instanceof Error ? e.message : String(e), findings: [], notes: [] };
      }
      return { check: c, r, ms: Math.round(performance.now() - t) };
    }),
  );

  /** @type {Finding[]} */
  let findings = [];
  /** @type {CheckResult[]} */
  const checks = [];
  let envError = false;
  for (const { check, r, ms } of results) {
    const fs = (r.findings ?? []).map((f) => ({ check: check.id, rule: f.rule, severity: f.severity, file: f.file ?? null, line: f.line ?? null, column: f.column ?? null, message: f.message }));
    let status = r.error ? 'error' : r.skippedReason ? 'skipped' : fs.length ? 'fail' : 'pass';
    if (r.error) envError = true;
    if (status === 'skipped' && options.ci && check.required && !r.notApplicable) {
      envError = true;
      status = 'fail';
      fs.push({ check: check.id, rule: 'doctor/check-skipped', severity: 'error', file: null, line: null, column: null, message: `${check.id} could not run (${r.skippedReason}); --ci requires it.` });
    }
    findings.push(...fs);
    checks.push({
      id: check.id,
      status,
      ...(options.timestamps ? { durationMs: ms } : {}),
      ...(r.skippedReason ? { skippedReason: r.skippedReason } : {}),
      ...(r.error ? { error: r.error } : {}),
      notes: r.notes ?? [],
      ...(r.detail ? { detail: r.detail } : {}),
    });
  }
  // --ci: strict; every warning is an error
  if (options.ci) findings = findings.map((f) => (f.severity === 'warn' ? { ...f, severity: 'error' } : f));
  // a check that found only warnings still says "fail" only under --ci
  findings = sortFindings(findings);

  const byCheck = {};
  const byRule = {};
  for (const f of findings) {
    byCheck[f.check] = (byCheck[f.check] ?? 0) + 1;
    byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  }
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.length - errors;
  const exitCode = envError ? 2 : errors || (options.ci && warnings) ? 1 : 0;
  const display = relative(options.baseDir ?? cwd, root).split('\\').join('/') || '.';
  return {
    version: pkg.version,
    root: display,
    mode,
    ...(options.timestamps ? { startedAt: startedAt.toISOString(), durationMs: Math.round(performance.now() - t0) } : {}),
    summary: { errors, warnings, byCheck: sorted(byCheck), byRule: sorted(byRule) },
    checks,
    findings,
    notes,
    exitCode,
    // not part of the JSON shape (absolute paths, timings): for the text view and the tests
    meta: { root, pkgRoot: pkg.pkgRoot, pkgHow: pkg.how, ms: Math.round(performance.now() - t0), timings: ctx.timings, ci: Boolean(options.ci) },
  };
}

/** The JSON shape: what `magik doctor --json` prints (no absolute paths, no timings unless asked). */
export function toJson(r) {
  const { meta, exitCode, ...rest } = r;
  return { ...rest, exitCode };
}

export { formatText, formatGithub } from './format.mjs';
