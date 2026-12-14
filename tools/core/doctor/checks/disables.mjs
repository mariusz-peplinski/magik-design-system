// Check `disables`: every comment that switches a linter or the type checker off (scanDisables of
// the installed package) is a finding unless the project's .magik-disables.json approves it with a
// reason; approved ones are counted. The approved ones also mark lines where lint findings are not
// reported (oxlint honours inline disables, ESLint's agent preset does not: one rule for both).
//
// An approval is a reviewer's decision, so one that the same change adds is reported: against HEAD
// in a working tree (an error: whoever wrote the disable comment also approved it), against the
// base branch under --ci (a note for the reviewer: a pull request is where approvals are added).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ALLOW_FILE = '.magik-disables.json';

/**
 * Run scanDisables of the package over the project (or over some files).
 * @param {{ root: string, pkgRoot: string, files?: string[], fileSet?: Set<string>, prunedDirs?: string[] }} o
 */
export async function scan({ root, pkgRoot, files, fileSet, prunedDirs = [] }) {
  const mod = await import(pathToFileURL(join(pkgRoot, 'lint', 'scan-disables.mjs')).href);
  const escape = (p) => p.replace(/[[\]{}()*?!+@]/g, '[$&]');
  const opts = files
    ? { cwd: root, globs: files.map(escape), allowFile: ALLOW_FILE }
    : { cwd: root, ignore: [...mod.DEFAULT_IGNORE, ...prunedDirs.map((d) => `${escape(d)}/**`)], allowFile: ALLOW_FILE };
  const r = mod.scanDisables(opts);
  // the doctor's own file set decides (it honours .gitignore); scanDisables globs on its own
  const keep = (h) => !fileSet || fileSet.has(h.file);
  return { ...r, hits: r.hits.filter(keep), allowed: r.allowed.filter(keep) };
}

/**
 * Lines where an approved disable comment applies: file -> Set of line numbers.
 * -next-line: the next line; -line: its own line; a block disable: up to its `-enable` or the end.
 * @param {string} root
 * @param {{ file: string, line: number, kind: string, directive: string }[]} allowed
 */
export function approvedLines(root, allowed) {
  /** @type {Map<string, Set<number>>} */
  const map = new Map();
  const texts = new Map();
  const add = (file, from, to) => {
    if (!map.has(file)) map.set(file, new Set());
    for (let l = from; l <= to; l++) map.get(file).add(l);
  };
  for (const a of allowed) {
    const d = a.directive;
    if (/-next-line\b/.test(d)) add(a.file, a.line, a.line + 1);
    else if (/-line\b/.test(d)) add(a.file, a.line, a.line);
    else if (a.kind.startsWith('ts-') || a.kind === 'biome-ignore') add(a.file, a.line, a.line + 1);
    else {
      if (!texts.has(a.file)) {
        try {
          texts.set(a.file, readFileSync(join(root, a.file), 'utf8').split(/\r?\n/));
        } catch {
          texts.set(a.file, []);
        }
      }
      const lines = texts.get(a.file);
      const tool = a.kind.replace(/-(disable|config)$/, '');
      let end = lines.length;
      for (let i = a.line; i < lines.length; i++) {
        if (new RegExp(`${tool}-enable\\b`).test(lines[i])) {
          end = i + 1;
          break;
        }
      }
      add(a.file, a.line, end);
    }
  }
  return map;
}

const entryKey = (e) => `${e?.path}\u0000${e?.pattern}`;
const entriesOf = (text) => {
  try {
    const allow = JSON.parse(text)?.allow;
    return Array.isArray(allow) ? allow : [];
  } catch {
    return [];
  }
};

/**
 * Approvals in .magik-disables.json that the revision `rev` does not have.
 * @returns {{ path: string, pattern: string }[] | null} null when git cannot say (no repository, no such revision)
 */
export function newApprovals(root, rev) {
  const git = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true });
  if (git(['rev-parse', '--verify', '--quiet', `${rev}^{commit}`]).status !== 0) return null;
  let now;
  try {
    now = entriesOf(readFileSync(join(root, ALLOW_FILE), 'utf8'));
  } catch {
    return [];
  }
  const shown = git(['show', `${rev}:./${ALLOW_FILE}`]);
  const before = new Set((shown.status === 0 ? entriesOf(shown.stdout) : []).map(entryKey));
  return now.filter((e) => !before.has(entryKey(e)));
}

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function disablesCheck(ctx) {
  const r = await ctx.disables;
  const findings = [];
  for (const e of r.errors) findings.push({ rule: 'scan-disables', severity: 'error', file: ALLOW_FILE, line: null, column: null, message: `${e.replace(/^.*?\.magik-disables\.json:\s*/, '')}.` });
  for (const h of r.hits) {
    findings.push({
      rule: 'scan-disables',
      severity: 'error',
      file: h.file,
      line: h.line,
      column: h.column,
      message: `${h.kind} comment with no approved entry. Fix the code instead of switching the check off; a disable that must stay goes into ${ALLOW_FILE} with a reason (path, pattern, reason), where a reviewer sees it.`,
    });
  }
  if (ctx.mode === 'full') {
    for (const u of r.unusedAllow) {
      findings.push({ rule: 'scan-disables', severity: 'warn', file: ALLOW_FILE, line: null, column: null, message: `allow[${u.index}] (${u.path}, ${u.pattern}) approves nothing: delete the entry.` });
    }
  }
  const notes = [`${r.files} files scanned, ${r.allowed.length} approved disable comment(s)${r.allowed.length ? ` (${ALLOW_FILE})` : ''}`];
  if (ctx.mode === 'full') {
    const base = ctx.opts.ci ? (ctx.env.MAGIK_BASE_REF || (ctx.env.GITHUB_BASE_REF ? `origin/${ctx.env.GITHUB_BASE_REF}` : null)) : 'HEAD';
    const added = base ? newApprovals(ctx.root, base) : null;
    const name = (e) => `(${e.path}, ${e.pattern})`;
    if (added?.length && ctx.opts.ci) notes.push(`${added.length} approval(s) added against ${base}: ${added.map(name).join(', ')}. For the reviewers who own the design rules (CODEOWNERS).`);
    // a base that was named and is not in this checkout (a shallow clone without the base branch): say so
    else if (ctx.opts.ci && base && added === null) notes.push(`approvals added by this change were not compared: ${base} is not in this checkout (fetch the base branch, or set MAGIK_BASE_REF).`);
    else if (added?.length) {
      for (const e of added) {
        findings.push({
          rule: 'doctor/self-approved-disable',
          severity: 'error',
          file: ALLOW_FILE,
          line: null,
          column: null,
          message: `The approval ${name(e)} is not in the last commit: this change adds it. An approval is the decision of a reviewer who owns the design rules (CODEOWNERS), not of the change that needs it. Fix the code and remove the disable comment and this entry; if the finding has to stay, leave it failing and say so in your report. (A person who means to approve it commits ${ALLOW_FILE}: this check compares with HEAD.)`,
        });
      }
    }
  }
  const detail = r.allowed.length ? `${r.allowed.length} approved` : '';
  return { findings, notes, detail };
}
