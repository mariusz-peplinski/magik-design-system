// The consumer project as `magik doctor` sees it: its root, the installed magik-design-system,
// the files to check (a walk that honours the root .gitignore and always skips node_modules and
// build output), and the files changed in git. Node built-ins only (git only for --changed).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { UsageError } from '../tokens.mjs';

export const PACKAGE = 'magik-design-system';

/** Directories never checked, at any depth (dependencies, build output, caches, VCS). */
export const IGNORED_DIRS = new Set([
  'node_modules', 'dist', 'build', 'out', '.next', '.nuxt', '.output', '.svelte-kit', '.turbo', '.vercel', '.netlify',
  'coverage', 'storybook-static', '.git', '.hg', '.svn', '.cache', '.parcel-cache', '.vite', '.yarn', '.pnpm-store', '__screenshots__', '_site',
]);

/** JS/TS sources lint-js takes; CSS lint-css takes. */
export const JS_EXT = /\.(?:ts|tsx|js|jsx|mts|mjs|cts|cjs)$/;
export const LINT_JS_EXT = /\.(?:ts|tsx|js|jsx|mts|mjs)$/;
export const CSS_EXT = /\.css$/;

/** Where app code usually lives; lint-js takes these when no --glob is given (all of the project when none exists). */
export const SOURCE_ROOTS = ['src', 'app', 'pages', 'components'];

/** Forward-slash path of `abs` relative to `root`. */
export const relTo = (root, abs) => relative(root, abs).split(sep).join('/');

/** Read JSON, or null. */
export function readJsonSafe(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch {
    return null;
  }
}

/**
 * The project root: the nearest directory, from `start` up, with a package.json.
 * @param {string} start
 */
export function findRoot(start) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, 'package.json'))) return dir;
    const up = dirname(dir);
    if (up === dir) throw new UsageError(`No package.json in ${resolve(start)} or above it: run magik doctor in your project, or pass --cwd <project>.`);
    dir = up;
  }
}

/**
 * Where Node would find package `name` from `from`: the nearest node_modules/<name> going up.
 * @returns {string | null} the package directory
 */
export function findPackageDir(name, from) {
  let dir = resolve(from);
  for (;;) {
    const p = join(dir, 'node_modules', ...name.split('/'));
    if (existsSync(join(p, 'package.json'))) return p;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export function realpathOr(p) {
  try {
    return realpathSync(p);
  } catch {
    return p;
  }
}

/**
 * The magik-design-system the project uses: the installed copy, or the project itself when it IS
 * the design system, or (last) the package this code runs from.
 * @param {string} root project root
 * @param {string} engineRoot package root of the running doctor
 * @returns {{ pkgRoot: string, version: string, how: 'installed'|'self'|'engine' }}
 */
export function resolveMagik(root, engineRoot) {
  const own = readJsonSafe(join(root, 'package.json'));
  if (own?.name === PACKAGE) return { pkgRoot: root, version: own.version ?? '?', how: 'self' };
  const dir = findPackageDir(PACKAGE, root);
  if (dir) return { pkgRoot: dir, version: readJsonSafe(join(dir, 'package.json'))?.version ?? '?', how: 'installed' };
  return { pkgRoot: engineRoot, version: readJsonSafe(join(engineRoot, 'package.json'))?.version ?? '?', how: 'engine' };
}

/**
 * A .gitignore pattern list as a matcher (the root .gitignore only: negation, anchoring,
 * directory-only patterns, `*`, `**`, `?`, classes).
 * @param {string} text
 * @returns {(rel: string, isDir: boolean) => boolean | undefined} true ignored, false re-included, undefined no rule
 */
export function gitignoreMatcher(text) {
  const rules = [];
  for (let line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    line = line.replace(/(?<!\\)\s+$/, '');
    const neg = line.startsWith('!');
    if (neg) line = line.slice(1);
    if (line.startsWith('\\#') || line.startsWith('\\!')) line = line.slice(1);
    const dirOnly = line.endsWith('/');
    if (dirOnly) line = line.slice(0, -1);
    const anchored = line.includes('/');
    if (line.startsWith('/')) line = line.slice(1);
    if (!line) continue;
    let re = '';
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '*' && line[i + 1] === '*') {
        if (line[i + 2] === '/') {
          re += '(?:.*/)?';
          i += 2;
        } else {
          re += '.*';
          i += 1;
        }
      } else if (c === '*') re += '[^/]*';
      else if (c === '?') re += '[^/]';
      else if (c === '[') {
        const end = line.indexOf(']', i + 1);
        if (end > i) {
          re += `[${line.slice(i + 1, end).replace(/^!/, '^').replace(/\\/g, '\\\\')}]`;
          i = end;
        } else re += '\\[';
      } else if (c === '\\' && i + 1 < line.length) re += `\\${line[++i]}`;
      else re += c.replace(/[.+^${}()|\]]/g, '\\$&');
    }
    rules.push({ neg, dirOnly, re: new RegExp(anchored ? `^${re}$` : `^(?:.*/)?${re}$`) });
  }
  return (rel, isDir) => {
    let res;
    for (const r of rules) if ((!r.dirOnly || isDir) && r.re.test(rel)) res = !r.neg;
    return res;
  };
}

/**
 * The ignore test of a project: IGNORED_DIRS at any depth plus its root .gitignore.
 * @param {string} root
 * @returns {{ dir: (rel: string) => boolean, file: (rel: string) => boolean, path: (rel: string) => boolean }}
 */
export function ignoreOf(root) {
  const gi = existsSync(join(root, '.gitignore')) ? gitignoreMatcher(readFileSync(join(root, '.gitignore'), 'utf8')) : () => undefined;
  const dir = (rel) => IGNORED_DIRS.has(rel.slice(rel.lastIndexOf('/') + 1)) || gi(rel, true) === true;
  const file = (rel) => gi(rel, false) === true;
  // a path given on the command line: ignored when one of its directories or the file is
  const path = (rel) => {
    const parts = rel.split('/');
    for (let i = 1; i < parts.length; i++) if (dir(parts.slice(0, i).join('/'))) return true;
    return file(rel);
  };
  return { dir, file, path };
}

/**
 * Every file of the project that is not ignored, relative, sorted; plus the ignored directories
 * met on the way (for tools that glob on their own).
 * @param {string} root
 * @param {ReturnType<typeof ignoreOf>} ignore
 */
export function walkProject(root, ignore) {
  const files = [];
  const prunedDirs = [];
  const walk = (rel) => {
    let entries;
    try {
      entries = readdirSync(rel ? join(root, ...rel.split('/')) : root, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (ignore.dir(p)) prunedDirs.push(p);
        else walk(p);
      } else if (e.isFile() && !ignore.file(p)) files.push(p);
    }
  };
  walk('');
  return { files: files.sort(), prunedDirs: prunedDirs.sort() };
}

/** A glob (as --glob takes it) as a RegExp over relative paths; `{a,b}` alternatives allowed. */
export function globMatcher(glob) {
  const g = glob.replace(/^\.?\//, '');
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*' && g[i + 1] === '*') {
      if (g[i + 2] === '/') {
        re += '(?:.*/)?';
        i += 2;
      } else {
        re += '.*';
        i += 1;
      }
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else if (c === '{') {
      const end = g.indexOf('}', i);
      re += `(?:${g.slice(i + 1, end).split(',').map((s) => s.replace(/[.+^$()|[\]\\]/g, '\\$&')).join('|')})`;
      i = end;
    } else re += c.replace(/[.+^$()|[\]\\]/g, '\\$&');
  }
  const rx = new RegExp(`^${re}$`);
  return (rel) => rx.test(rel);
}

/**
 * The files lint-js takes: under the source roots that exist (else the whole project), or the
 * --glob patterns; plus the JS/TS files left out, counted per top-level directory.
 * @param {string[]} files all project files
 * @param {string[] | undefined} globs
 */
export function jsSources(files, globs) {
  const js = files.filter((f) => LINT_JS_EXT.test(f) && !/\.d\.[cm]?ts$/.test(f));
  let scope;
  let roots;
  if (globs?.length) {
    const ms = globs.map(globMatcher);
    scope = (f) => ms.some((m) => m(f));
    roots = globs;
  } else {
    const present = SOURCE_ROOTS.filter((r) => files.some((f) => f.startsWith(`${r}/`)));
    roots = present.length ? present.map((r) => `${r}/**`) : ['**'];
    scope = present.length ? (f) => present.some((r) => f.startsWith(`${r}/`)) : () => true;
  }
  const inScope = js.filter(scope);
  const left = {};
  for (const f of files.filter((x) => JS_EXT.test(x) && !scope(x))) {
    const top = f.includes('/') ? `${f.slice(0, f.indexOf('/'))}/` : '(root)';
    left[top] = (left[top] ?? 0) + 1;
  }
  return { files: inScope, roots, left };
}

/**
 * Files changed in git: the working tree and the index, untracked files, and (with `ref`) the
 * commits since `ref`. Relative to `root`, existing files only.
 * @param {string} root
 * @param {string} [ref]
 */
export function changedFiles(root, ref) {
  const git = (args) => {
    const r = spawnSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
    if (r.error) throw new UsageError(`--changed needs git: ${r.error.message}`);
    if (r.status !== 0) throw new UsageError(`git ${args.join(' ')} failed: ${(r.stderr || '').trim().split('\n')[0]}`);
    return r.stdout.split('\n').map((l) => l.trim()).filter(Boolean);
  };
  const top = git(['rev-parse', '--show-toplevel'])[0];
  const fromTop = (p) => relTo(root, resolve(top, p));
  // a repository with no commit yet: everything staged is new
  const hasHead = spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD'], { cwd: root, windowsHide: true }).status === 0;
  if (!hasHead && ref) throw new UsageError(`--changed ${ref}: this repository has no commit yet`);
  const set = new Set([
    ...git(hasHead ? ['diff', '--name-only', '--diff-filter=d', 'HEAD'] : ['diff', '--name-only', '--diff-filter=d', '--cached']).map(fromTop),
    ...git(['ls-files', '--others', '--exclude-standard', '--full-name']).map(fromTop),
    ...(ref ? git(['diff', '--name-only', '--diff-filter=d', `${ref}...HEAD`]).map(fromTop) : []),
  ]);
  return [...set].filter((f) => !f.startsWith('../') && existsSync(join(root, f))).sort();
}

/**
 * Normalise paths given with --file: relative to the project, existing, not ignored.
 * @returns {{ files: string[], dropped: string[] }}
 */
export function normaliseFiles(root, cwd, list, ignore) {
  const files = [];
  const dropped = [];
  for (const p of list) {
    const abs = isAbsolute(p) ? p : resolve(cwd, p);
    const rel = relTo(root, abs);
    if (rel.startsWith('../') || isAbsolute(rel)) dropped.push(`${p} (outside the project)`);
    else if (!existsSync(abs) || !statSync(abs).isFile()) dropped.push(`${rel} (not a file)`);
    else if (ignore.path(rel)) dropped.push(`${rel} (ignored)`);
    else files.push(rel);
  }
  return { files: [...new Set(files)].sort(), dropped };
}
