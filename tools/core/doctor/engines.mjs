// The linters `magik doctor` runs, always with the configuration of the INSTALLED package (the
// strict `agent` presets), never with the project's own config files: a temporary config is written
// outside the project (os.tmpdir()), the files to lint are passed by path, and every linter-side
// ignore file and nested config is switched off. Bins are resolved from the project, then from the
// package, and run with `node <bin>` (never npx). Findings are normalised to
// { rule, severity, file, line, column, message }.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { findPackageDir, readJsonSafe, realpathOr, relTo } from './project.mjs';

/** Environment variables that change what the presets do: never inherited by a doctor run. */
export const AMBIENT = ['MAGIK_LINT_DATA', 'MAGIK_OXLINT_AGENT', 'MAGIK_ESLINT_AGENT'];

/**
 * A linter's bin: from the project first, then from the package.
 * @param {'oxlint'|'eslint'|'stylelint'} name
 * @param {string[]} from directories to resolve from, in order
 * @returns {{ bin: string, version: string, dir: string } | null}
 */
export function findBin(name, from) {
  for (const f of from) {
    const dir = findPackageDir(name, f);
    if (!dir) continue;
    const pkg = readJsonSafe(join(dir, 'package.json'));
    const rel = typeof pkg?.bin === 'string' ? pkg.bin : pkg?.bin?.[name];
    if (rel && existsSync(join(dir, rel))) return { bin: join(dir, rel), version: pkg.version ?? '?', dir };
  }
  return null;
}

/** True when a package resolves from `from` (e.g. typescript-eslint for the ESLint preset). */
export const resolvable = (name, from) => from.some((f) => findPackageDir(name, f) !== null);

/** The child environment: no ambient preset switches; MAGIK_LINT_DATA only when pinned on purpose. */
export function childEnv(env, lintData) {
  const out = { ...env, NO_COLOR: '1', FORCE_COLOR: '0' };
  for (const k of AMBIENT) delete out[k];
  if (lintData) out.MAGIK_LINT_DATA = resolve(lintData);
  return out;
}

/**
 * Run `node <bin> ...args`.
 * @returns {Promise<{ status: number | null, stdout: string, stderr: string, ms: number, error?: string }>}
 */
export function runNode(bin, args, { cwd, env, timeout = 120_000 }) {
  return new Promise((done) => {
    const t0 = performance.now();
    let stdout = '';
    let stderr = '';
    let child;
    try {
      child = spawn(process.execPath, [bin, ...args], { cwd, env, windowsHide: true });
    } catch (e) {
      done({ status: null, stdout, stderr, ms: 0, error: e instanceof Error ? e.message : String(e) });
      return;
    }
    const timer = setTimeout(() => child.kill(), timeout);
    child.stdout.setEncoding('utf8').on('data', (d) => (stdout += d));
    child.stderr.setEncoding('utf8').on('data', (d) => (stderr += d));
    child.on('error', (e) => {
      clearTimeout(timer);
      done({ status: null, stdout, stderr, ms: performance.now() - t0, error: e.message });
    });
    child.on('close', (status, signal) => {
      clearTimeout(timer);
      done({ status, stdout, stderr, ms: performance.now() - t0, ...(signal ? { error: `killed (${signal})` } : {}) });
    });
  });
}

/** Split a file list so one command line stays under Windows' limit (32767 chars). */
export function chunks(files, max = 24_000) {
  const out = [];
  let cur = [];
  let len = 0;
  for (const f of files) {
    if (cur.length && len + f.length + 3 > max) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(f);
    len += f.length + 3;
  }
  if (cur.length) out.push(cur);
  return out;
}

/** The first JSON value in a text (tools sometimes print a line before it). */
function parseJson(text) {
  const start = text.search(/[[{]/);
  if (start < 0) throw new Error('no JSON in the output');
  return JSON.parse(text.slice(start));
}

/** Write a file atomically (two doctor runs may share the config directory). */
function writeAtomic(file, text) {
  if (existsSync(file) && readFileSync(file, 'utf8') === text) return;
  const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}

/**
 * The directory of the generated configs of one installed package (outside the project). Keyed by
 * the package's real path, and every config in it names the package by that real path: a package
 * reached through a link (npm link, a junction) shares the configs of its target, and a link
 * that is gone later cannot leave a config behind that points through it.
 * @param {string} pkgRoot
 */
export function configDir(pkgRoot) {
  const dir = join(tmpdir(), 'magik-doctor', createHash('sha1').update(realpathOr(pkgRoot)).digest('hex').slice(0, 12));
  mkdirSync(dir, { recursive: true });
  return dir;
}

const stamp = (f) => {
  try {
    const s = statSync(f);
    return `${s.size}:${s.mtimeMs}`;
  } catch {
    return '-';
  }
};

/**
 * The oxlint config: the package's `agent` preset, serialised to JSON around the absolute path of
 * its plugin. Cached per package and data; rebuilt when a file it is made from changes.
 * @param {string} pkgRoot
 * @param {string | undefined} lintData
 */
export async function oxlintConfig(pkgRoot, lintData) {
  pkgRoot = realpathOr(pkgRoot);
  const dir = configDir(pkgRoot);
  const sources = ['lint/oxlint/preset.mjs', 'lint/levels.mjs', 'lint/data.mjs', 'lint/eslint-plugin/index.mjs', 'manifest/components.json', 'manifest/classes.json', 'package.json'];
  const key = createHash('sha1')
    .update(JSON.stringify([pkgRoot, lintData ?? '', ...sources.map((s) => stamp(join(pkgRoot, ...s.split('/')))), ...(lintData ? [stamp(join(lintData, 'components.json'))] : [])]))
    .digest('hex')
    .slice(0, 16);
  const file = join(dir, `oxlintrc.${key}.json`);
  if (existsSync(file)) return file;
  const prev = process.env.MAGIK_LINT_DATA;
  if (lintData) process.env.MAGIK_LINT_DATA = resolve(lintData);
  else delete process.env.MAGIK_LINT_DATA;
  try {
    const preset = await import(pathToFileURL(join(pkgRoot, 'lint', 'oxlint', 'preset.mjs')).href);
    const pluginPath = join(pkgRoot, 'lint', 'eslint-plugin', 'index.mjs');
    const cfg = preset.magikOxlint ? preset.magikOxlint({ pluginPath, strict: true }) : preset.agent;
    writeAtomic(file, `${JSON.stringify(cfg, null, 2)}\n`);
  } finally {
    if (prev === undefined) delete process.env.MAGIK_LINT_DATA;
    else process.env.MAGIK_LINT_DATA = prev;
  }
  return file;
}

/** The ESLint config: a flat config that re-exports the package's `agent` preset. */
export function eslintConfig(pkgRoot) {
  pkgRoot = realpathOr(pkgRoot);
  const file = join(configDir(pkgRoot), 'eslint.config.mjs');
  writeAtomic(
    file,
    `// Generated by magik doctor: the agent preset of ${pkgRoot}. Do not edit.\nimport { agent } from '${pathToFileURL(join(pkgRoot, 'lint', 'eslint', 'preset.mjs')).href}';\nexport default [...agent];\n`,
  );
  return file;
}

/** The stylelint config: the package's config, re-exported. */
export function stylelintConfig(pkgRoot) {
  pkgRoot = realpathOr(pkgRoot);
  const file = join(configDir(pkgRoot), 'stylelint.config.mjs');
  writeAtomic(file, `// Generated by magik doctor. Do not edit.\nexport { default } from '${pathToFileURL(join(pkgRoot, 'lint', 'stylelint', 'index.mjs')).href}';\n`);
  return file;
}

/** An empty ignore file: replaces .eslintignore / .stylelintignore of the project. */
export function emptyIgnore(pkgRoot) {
  const file = join(configDir(pkgRoot), 'empty.ignore');
  if (!existsSync(file)) writeAtomic(file, '');
  return file;
}

/** oxlint reports byte columns; editors and ESLint count UTF-16 units. */
function utf16Column(root, file, line, byteCol, cache) {
  if (!cache.has(file)) {
    try {
      cache.set(file, readFileSync(join(root, file), 'utf8').split(/\r?\n/));
    } catch {
      cache.set(file, []);
    }
  }
  const text = cache.get(file)[line - 1] ?? '';
  return Buffer.from(text, 'utf8').subarray(0, Math.max(0, byteCol - 1)).toString('utf8').length + 1;
}

/** "magik(no-raw-color)" -> "magik/no-raw-color"; "eslint(no-restricted-imports)" -> "no-restricted-imports". */
export const oxRule = (code) => {
  const m = /^([\w-]+)\((.+)\)$/.exec(code ?? '');
  if (!m) return code || 'parse-error';
  return m[1] === 'eslint' ? m[2] : `${m[1]}/${m[2]}`;
};

/** Rule ids that differ only by engine, under one name. */
const SAME_RULE = { 'magik-ts/ban-ts-comment': 'typescript/ban-ts-comment', '@typescript-eslint/ban-ts-comment': 'typescript/ban-ts-comment' };

/**
 * @typedef {{ rule: string, severity: 'error'|'warn', file: string | null, line: number | null, column: number | null, message: string }} LintFinding
 * @typedef {{ ok: boolean, findings: LintFinding[], ms: number, error?: string, files: number }} LintResult
 */

/**
 * oxlint with the agent preset. Every finding is an error: the agent preset denies warnings.
 * @returns {Promise<LintResult>}
 */
export async function runOxlint({ bin, root, files, pkgRoot, env, lintData }) {
  const cfg = await oxlintConfig(pkgRoot, lintData);
  const findings = [];
  let ms = 0;
  const lines = new Map();
  for (const part of chunks(files)) {
    const r = await runNode(bin, ['-c', cfg, '--disable-nested-config', '--no-ignore', '--format', 'json', ...part], { cwd: root, env });
    ms += r.ms;
    if (r.error) return { ok: false, findings: [], ms, files: files.length, error: `oxlint: ${r.error}` };
    let out;
    try {
      out = parseJson(r.stdout);
    } catch {
      return { ok: false, findings: [], ms, files: files.length, error: `oxlint exited ${r.status}: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 3).join(' | ').slice(0, 300)}` };
    }
    for (const d of out.diagnostics ?? []) {
      const span = d.labels?.[0]?.span ?? {};
      const file = d.filename ? relTo(root, resolve(root, d.filename)) : null;
      const rule = oxRule(d.code);
      findings.push({
        rule: SAME_RULE[rule] ?? rule,
        severity: 'error',
        file,
        line: span.line ?? null,
        column: span.line && file ? utf16Column(root, file, span.line, span.column, lines) : null,
        message: [d.message, d.help].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(),
      });
    }
  }
  return { ok: true, findings, ms, files: files.length };
}

/**
 * ESLint with the agent preset (noInlineConfig). Its "has no effect because of noInlineConfig"
 * notices are dropped: the `disables` check reports every disable comment itself.
 * @returns {Promise<LintResult>}
 */
export async function runEslint({ bin, root, files, pkgRoot, env }) {
  const cfg = eslintConfig(pkgRoot);
  const findings = [];
  let ms = 0;
  for (const part of chunks(files)) {
    const r = await runNode(bin, ['-c', cfg, '--no-ignore', '--no-warn-ignored', '--format', 'json', ...part], { cwd: root, env });
    ms += r.ms;
    if (r.error) return { ok: false, findings: [], ms, files: files.length, error: `eslint: ${r.error}` };
    let out;
    try {
      out = parseJson(r.stdout);
    } catch {
      return { ok: false, findings: [], ms, files: files.length, error: `eslint exited ${r.status}: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 3).join(' | ').slice(0, 300)}` };
    }
    for (const f of out) {
      for (const m of f.messages) {
        if (!m.ruleId && /noInlineConfig/.test(m.message)) continue;
        const rule = m.ruleId ?? (m.fatal ? 'parse-error' : /unused/i.test(m.message) ? 'eslint/unused-disable-directive' : 'eslint/directive');
        findings.push({
          rule: SAME_RULE[rule] ?? rule,
          severity: 'error',
          file: relTo(root, f.filePath),
          line: m.line ?? null,
          column: m.column ?? null,
          message: m.message.replace(/\s+/g, ' ').trim(),
        });
      }
    }
  }
  return { ok: true, findings, ms, files: files.length };
}

/**
 * stylelint with the package config; .stylelintignore of the project replaced by an empty file.
 * @returns {Promise<LintResult>}
 */
export async function runStylelint({ bin, root, files, pkgRoot, env }) {
  const cfg = stylelintConfig(pkgRoot);
  const ignore = emptyIgnore(pkgRoot);
  const findings = [];
  let ms = 0;
  for (const part of chunks(files)) {
    const r = await runNode(bin, [...part, '--config', cfg, '--ignore-path', ignore, '--formatter', 'json', '--allow-empty-input'], { cwd: root, env });
    ms += r.ms;
    if (r.error) return { ok: false, findings: [], ms, files: files.length, error: `stylelint: ${r.error}` };
    let out;
    try {
      out = parseJson(r.stdout.trim() ? r.stdout : r.stderr);
      if (!Array.isArray(out)) throw new Error('not a result list');
    } catch {
      return { ok: false, findings: [], ms, files: files.length, error: `stylelint exited ${r.status}: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 3).join(' | ').slice(0, 300)}` };
    }
    for (const f of out) {
      const file = f.source ? relTo(root, f.source) : null;
      for (const w of f.warnings ?? []) {
        findings.push({ rule: w.rule, severity: 'error', file, line: w.line ?? null, column: w.column ?? null, message: w.text.replace(/\s*\([\w/-]+\)$/, '').replace(/\s+/g, ' ').trim() });
      }
      for (const w of f.parseErrors ?? []) findings.push({ rule: 'parse-error', severity: 'error', file, line: w.line ?? null, column: w.column ?? null, message: w.text });
      for (const w of f.invalidOptionWarnings ?? []) {
        return { ok: false, findings: [], ms, files: files.length, error: `stylelint config: ${w.text}` };
      }
    }
  }
  return { ok: true, findings, ms, files: files.length };
}
