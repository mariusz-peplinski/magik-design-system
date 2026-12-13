// Integrity of an installed magik-design-system: a sha256 per shipped file of its code and data
// (INTEGRITY_DIRS: the CSS, the React build, tokens, lint rules, manifest, and the CLI, MCP server
// and doctor themselves), written at design-system build time (tools/build/integrity.mjs)
// into manifest/integrity.json and recomputed by `magik doctor` (check `integrity`) in a project.
// An agent told "make it look like X" sometimes patches node_modules/magik-design-system or its
// lint rules; this is the check that sees it.
//
// Both sides enumerate files with the same function, honouring the `!negations` of package.json
// "files" (lint/fixtures/ and the tests are not shipped). Text files are hashed with CRLF turned
// into LF, so a checkout with other line ends does not look edited. Node built-ins only.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Where the hashes live, relative to the package root. */
export const INTEGRITY_FILE = 'manifest/integrity.json';

/**
 * The directories whose files are hashed: every shipped directory with code or data an agent could
 * edit to pass a check (fonts/, demo/ and docs/ are left out: large, or prose). The listing matches
 * `npm pack` for these directories (checked against `npm pack --dry-run --json`).
 */
export const INTEGRITY_DIRS = ['bin', 'css', 'dist', 'js', 'lint', 'manifest', 'scripts', 'tokens', 'tools/cli', 'tools/core', 'tools/mcp', 'types'];

/** Never shipped by npm (and never part of the hash), whatever "files" says. */
const NPM_JUNK = /(^|\/)(\.DS_Store|\._[^/]*|Thumbs\.db|npm-debug\.log|\.npmrc|[^/]*\.orig|\.[^/]*\.swp|\.git|\.svn|\.hg|CVS|node_modules)(\/|$)/;

/** A package.json "files" pattern (or any glob) as a RegExp over forward-slash paths. */
export function globToRegExp(glob) {
  let g = glob.replace(/^\.?\//, '');
  if (g.endsWith('/')) g = `${g}**`;
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*' && g[i + 1] === '*') {
      // `**/` = any number of directories; a trailing `**` = anything below
      if (g[i + 2] === '/') {
        re += '(?:.*/)?';
        i += 2;
      } else {
        re += '.*';
        i += 1;
      }
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

/**
 * The exclusions of a package: the `!` entries of package.json "files" plus the integrity file.
 * @param {string} root package root
 */
export function excludesOf(root) {
  let files = [];
  try {
    files = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).files ?? [];
  } catch {
    files = [];
  }
  return [...files.filter((f) => typeof f === 'string' && f.startsWith('!')).map((f) => f.slice(1)), INTEGRITY_FILE].sort();
}

/**
 * Every shipped file under `dirs`, relative, forward slashes, sorted.
 * @param {string} root
 * @param {{ dirs?: string[], exclude?: string[] }} [options]
 */
export function listShipped(root, { dirs = INTEGRITY_DIRS, exclude = excludesOf(root) } = {}) {
  const res = exclude.map((g) => [globToRegExp(g), globToRegExp(g.replace(/\/?$/, '/**'))]).flat();
  const skip = (rel) => NPM_JUNK.test(rel) || res.some((r) => r.test(rel));
  const out = [];
  const walk = (rel) => {
    let entries;
    try {
      entries = readdirSync(join(root, ...rel.split('/')), { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = `${rel}/${e.name}`;
      if (e.isDirectory()) {
        if (!skip(`${p}/`)) walk(p);
      } else if (e.isFile() && !skip(p)) out.push(p);
    }
  };
  for (const d of dirs) if (existsSync(join(root, d))) walk(d);
  return out.sort();
}

/** sha256 of a file; text (no NUL byte) is hashed with CRLF -> LF. */
export function hashFile(abs) {
  let buf = readFileSync(abs);
  if (!buf.subarray(0, 8000).includes(0) && buf.includes(13)) buf = Buffer.from(buf.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');
  return createHash('sha256').update(buf).digest('hex');
}

/**
 * The integrity record of a package root (what manifest/integrity.json holds).
 * @param {string} root
 * @param {{ dirs?: string[] }} [options]
 */
export function computeIntegrity(root, { dirs = INTEGRITY_DIRS } = {}) {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const exclude = excludesOf(root);
  const files = {};
  for (const rel of listShipped(root, { dirs, exclude })) files[rel] = hashFile(join(root, ...rel.split('/')));
  return {
    schemaVersion: 1,
    package: { name: pkg.name, version: pkg.version },
    $description:
      'sha256 of every shipped file of the directories below (text hashed with LF line ends), written at design-system build time by tools/build/integrity.mjs. `magik doctor` recomputes it in a project: a file edited, added or removed inside node_modules/magik-design-system is reported. Generated; do not edit.',
    algorithm: 'sha256',
    dirs: [...dirs],
    exclude,
    files,
  };
}

/**
 * Compare an installed package with its manifest/integrity.json.
 * @param {string} root package root
 * @returns {{ status: 'ok'|'changed'|'no-record'|'bad-record', version?: string, total: number,
 *   changed: string[], missing: string[], extra: string[], error?: string }}
 */
export function verifyIntegrity(root) {
  const file = join(root, ...INTEGRITY_FILE.split('/'));
  const empty = { total: 0, changed: [], missing: [], extra: [] };
  if (!existsSync(file)) return { status: 'no-record', ...empty };
  let rec;
  try {
    rec = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    return { status: 'bad-record', ...empty, error: e instanceof Error ? e.message : String(e) };
  }
  if (!rec || typeof rec.files !== 'object' || !Array.isArray(rec.dirs)) return { status: 'bad-record', ...empty, error: 'no "files" or "dirs"' };
  const now = listShipped(root, { dirs: rec.dirs, exclude: Array.isArray(rec.exclude) ? rec.exclude : excludesOf(root) });
  const want = rec.files;
  const changed = [];
  const extra = [];
  const seen = new Set();
  for (const rel of now) {
    seen.add(rel);
    if (!(rel in want)) extra.push(rel);
    else if (hashFile(join(root, ...rel.split('/'))) !== want[rel]) changed.push(rel);
  }
  const missing = Object.keys(want)
    .filter((rel) => !seen.has(rel))
    .sort();
  const status = changed.length || missing.length || extra.length ? 'changed' : 'ok';
  return { status, version: rec.package?.version, total: Object.keys(want).length, changed, missing, extra };
}
