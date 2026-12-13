// `magik doctor`: every deterministic Magik check of the project in one run. The engine
// (tools/core/doctor) is imported when the command runs, so other commands start as fast as before.
import { UsageError } from '../../core/tokens.mjs';

export const name = 'doctor';
export const summary = 'Check the project against Magik: setup, AGENTS.md, lint (package presets), disables, package integrity, look-alikes, gaps.';
export const usage = 'magik doctor [--only <ids>] [--skip <ids>] [--file <path>...] [--changed [<git ref>]] [--engine oxlint|eslint|both] [--ci] [--format text|github] [--json]';
export const options = [
  { name: 'cwd', value: '<dir>', summary: 'Project to check (default: the nearest package.json from the working directory up).' },
  { name: 'only', value: '<ids>', summary: 'Run only these checks (comma-separated): setup, agents, lint-js, lint-css, disables, integrity, shadows, gaps.' },
  { name: 'skip', value: '<ids>', summary: 'Skip these checks (comma-separated).' },
  { name: 'file', summary: 'Fast path for edit hooks: lint-js, lint-css and disables on the paths given as arguments only (--file a.tsx b.css, or --file a.tsx --file b.css).' },
  { name: 'changed', summary: 'Like --file, on the files changed in git (working tree, index, untracked); a git ref after it adds the commits since that ref.' },
  { name: 'since', value: '<git ref>', summary: 'With --changed: also the files changed since this ref (same as the ref argument).' },
  { name: 'engine', value: '<name>', summary: 'lint-js engine: oxlint (default), eslint, or both (reports where they disagree on magik/* rules). ESLint is used when oxlint is not installed.' },
  { name: 'glob', value: '<patterns>', summary: 'Source files of lint-js (comma-separated globs; default: src/**, app/**, pages/**, components/** where they exist, else the whole project).' },
  { name: 'max-findings', value: '<n>', summary: 'Findings shown in text output (default 40; 0 = all). --json always lists all.' },
  { name: 'ci', summary: 'Strict: warnings fail, a required check that cannot run fails; no colour.' },
  { name: 'format', value: '<text|github>', summary: 'Text report (default) or GitHub Actions annotations.' },
  { name: 'timestamps', summary: 'Add start time and durations to --json output (off by default: the output is deterministic).' },
];
export const examples = ['magik doctor', 'magik doctor --file src/App.tsx', 'magik doctor --changed origin/main', 'magik doctor --ci --format github', 'magik doctor --json --only lint-js,lint-css'];

/** @type {(args: any, ctx: any) => Promise<number>} */
export async function run({ positional, opts }, { cwd, env, json, print, printJson }) {
  const { formatGithub, formatText, runDoctor, toJson } = await import('../../core/doctor/index.mjs');
  // --file is a flag and the paths are the arguments, so `--file a --file b` keeps both (the CLI
  // parser keeps only the last value of an option given twice)
  const files = opts.file ? [...positional] : [];
  let since = typeof opts.since === 'string' ? opts.since : undefined;
  if (opts.file) {
    if (!files.length) throw new UsageError('--file needs a path: magik doctor --file src/App.tsx');
    if (opts.changed) throw new UsageError('--file and --changed do not go together: give the files, or let git find them.');
  } else if (opts.changed) {
    if (positional.length > 1) throw new UsageError(`--changed takes one git ref, not ${positional.length}.`);
    since = since ?? positional[0];
  } else if (positional.length) {
    throw new UsageError(`magik doctor takes no arguments (got "${positional[0]}"): use --file <path> to check one file.`);
  }
  const format = opts.format ?? 'text';
  if (!['text', 'github'].includes(format)) throw new UsageError('--format takes text or github (and --json for JSON).');
  const max = opts['max-findings'] === undefined ? 40 : Number(opts['max-findings']);
  if (!Number.isInteger(max) || max < 0) throw new UsageError('--max-findings takes a whole number from 0 (0 = all).');
  const start = typeof opts.cwd === 'string' ? opts.cwd : cwd;
  const { resolve } = await import('node:path');
  const r = await runDoctor({
    cwd: resolve(cwd, start),
    baseDir: cwd,
    only: opts.only,
    skip: opts.skip,
    files: files.length ? files : undefined,
    changed: Boolean(opts.changed),
    since,
    engine: opts.engine,
    ci: Boolean(opts.ci),
    globs: opts.glob,
    env,
    timestamps: Boolean(opts.timestamps),
  });
  if (json) printJson(toJson(r));
  else print(format === 'github' ? formatGithub(r) : formatText(r, { maxFindings: max }));
  return r.exitCode;
}
