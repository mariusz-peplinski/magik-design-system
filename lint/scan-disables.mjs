#!/usr/bin/env node
// Finds every way of switching a linter or the type checker off in a code base: the directives of
// ESLint (eslint-disable, -line, -next-line, and `eslint <rule>: off` config comments), of oxlint
// (oxlint-disable…), of stylelint (stylelint-disable…), biome-ignore, and the TypeScript comments
// that switch checking off (@ts-ignore, @ts-expect-error, @ts-nocheck).
// Each hit fails the run (exit 1) unless an allow file approves it with a reason.
//
//   node lint/scan-disables.mjs [globs…] [--json] [--allow <file>] [--cwd <dir>]
//
// Default globs: every JS/TS/CSS/HTML/MDX source under the cwd, without node_modules, dist, build, _site,
// coverage, .git. Default allow file: .magik-disables.json in the cwd, when it exists:
//   { "allow": [ { "path": "src/legacy/**", "pattern": "@ts-expect-error", "reason": "…" } ] }
// `path` is a glob relative to the cwd; `pattern` is a substring of the line, or /regex/flags;
// `reason` is required. An entry that approves nothing is reported, so the file does not rot.
//
// Also exported: scanDisables(options) for `magik doctor`.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// .mdx is scanned because eslint-mdx honours disable comments in JSX there. Plain .md is not linted.
export const DEFAULT_GLOBS = ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts,vue,svelte,astro,css,scss,sass,less,html,htm,mdx}'];
export const DEFAULT_IGNORE = ['**/node_modules/**', '**/dist/**', '**/build/**', '**/coverage/**', '**/.git/**', '**/.next/**', '**/out/**', '**/storybook-static/**', '**/_site/**'];
export const DEFAULT_ALLOW_FILE = '.magik-disables.json';

// A directive counts where the tools honour it: first thing in a comment (`// x`, `/* x`, `<!-- x`,
// JSX `{/* x */}`). Prose that merely mentions a directive later in a comment is not a hit.
const OPEN = String.raw`(?:\/\/|\/\*+|<!--)\s*`;
const DIRECTIVES = [
  ['eslint-disable', new RegExp(`${OPEN}eslint-disable(?:-next-line|-line)?\\b`)],
  ['eslint-config', new RegExp(`\\/\\*+\\s*eslint\\s+[@\\w/-]+\\s*:\\s*(?:["']?off["']?|0|\\[\\s*["']?off|\\[\\s*0)`)],
  ['oxlint-disable', new RegExp(`${OPEN}oxlint-disable(?:-next-line|-line)?\\b`)],
  ['stylelint-disable', new RegExp(`${OPEN}stylelint-disable(?:-next-line|-line)?\\b`)],
  ['biome-ignore', new RegExp(`${OPEN}biome-ignore(?:-all|-start)?\\b`)],
  ['ts-ignore', new RegExp(`${OPEN}@ts-ignore\\b`)],
  ['ts-expect-error', new RegExp(`${OPEN}@ts-expect-error\\b`)],
  ['ts-nocheck', new RegExp(`${OPEN}@ts-nocheck\\b`)],
];

function compilePattern(p) {
  const m = /^\/(.*)\/([a-z]*)$/.exec(p);
  if (m) return new RegExp(m[1], m[2]);
  return { test: (s) => s.includes(p) };
}

/** Read and check an allow file: { entries, errors }. */
export function readAllowFile(file) {
  const errors = [];
  if (!file || !fs.existsSync(file)) return { entries: [], errors };
  let json;
  try {
    json = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return { entries: [], errors: [`${file}: not valid JSON (${e.message})`] };
  }
  const list = Array.isArray(json) ? json : json.allow;
  if (!Array.isArray(list)) return { entries: [], errors: [`${file}: expected { "allow": [ … ] }`] };
  const entries = [];
  list.forEach((e, i) => {
    if (!e || typeof e.path !== 'string' || typeof e.pattern !== 'string' || typeof e.reason !== 'string' || !e.reason.trim()) {
      errors.push(`${file}: allow[${i}] needs "path", "pattern" and a non-empty "reason"`);
      return;
    }
    entries.push({ ...e, index: i, re: compilePattern(e.pattern), used: 0 });
  });
  return { entries, errors };
}

/**
 * @param {{ cwd?: string, globs?: string[], ignore?: string[], allowFile?: string|null }} [options]
 * @returns {{ hits: object[], allowed: object[], unusedAllow: object[], errors: string[], files: number }}
 */
export function scanDisables(options = {}) {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const globs = options.globs?.length ? options.globs : DEFAULT_GLOBS;
  const ignore = options.ignore ?? DEFAULT_IGNORE;
  const allowPath = options.allowFile === null ? null : path.resolve(cwd, options.allowFile ?? DEFAULT_ALLOW_FILE);
  const { entries, errors } = readAllowFile(allowPath);

  const files = new Set();
  for (const g of globs) {
    for (const f of fs.globSync(g, { cwd, exclude: (p) => ignore.some((ig) => path.matchesGlob(typeof p === 'string' ? p : p.name, ig)) })) {
      const rel = f.split(path.sep).join('/');
      if (ignore.some((ig) => path.matchesGlob(rel, ig))) continue;
      const abs = path.join(cwd, f);
      if (fs.statSync(abs).isFile()) files.add(rel);
    }
  }

  const hits = [];
  const allowed = [];
  for (const rel of [...files].sort()) {
    let text;
    try {
      text = fs.readFileSync(path.join(cwd, rel), 'utf8');
    } catch {
      continue;
    }
    if (!/disable|@ts-|biome-ignore|eslint\s/.test(text)) continue;
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const [kind, re] of DIRECTIVES) {
        const m = re.exec(line);
        if (!m) continue;
        const hit = { file: rel, line: i + 1, column: m.index + 1, kind, directive: m[0], text: line.trim().slice(0, 200) };
        const ok = entries.find((e) => path.matchesGlob(rel, e.path) && e.re.test(line));
        if (ok) {
          ok.used++;
          allowed.push({ ...hit, reason: ok.reason });
        } else hits.push(hit);
        break;
      }
    });
  }
  const unusedAllow = entries.filter((e) => e.used === 0).map(({ path: p, pattern, reason, index }) => ({ index, path: p, pattern, reason }));
  return { hits, allowed, unusedAllow, errors, files: files.size };
}

function main(argv) {
  const args = { globs: [], json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') args.json = true;
    else if (a === '--allow') args.allowFile = argv[++i];
    else if (a === '--no-allow') args.allowFile = null;
    else if (a === '--cwd') args.cwd = argv[++i];
    else if (a === '-h' || a === '--help') {
      console.log('usage: scan-disables [globs…] [--json] [--allow <file> | --no-allow] [--cwd <dir>]');
      return 0;
    } else args.globs.push(a);
  }
  const r = scanDisables(args);
  if (args.json) {
    console.log(JSON.stringify(r, null, 2));
  } else {
    for (const e of r.errors) console.error(`allow file: ${e}`);
    for (const h of r.hits) {
      console.log(`${h.file}:${h.line}:${h.column}  ${h.kind}  ${h.text}`);
    }
    for (const u of r.unusedAllow) console.log(`allow[${u.index}] approves nothing: ${u.path} ${u.pattern}`);
    console.log(`\n${r.files} files, ${r.hits.length} disable comment(s) not approved, ${r.allowed.length} approved.`);
    if (r.hits.length) {
      console.log('Fix the code instead of switching the check off. A disable that must stay goes into .magik-disables.json with a reason (path, pattern, reason), where a reviewer sees it.');
    }
  }
  return r.errors.length ? 2 : r.hits.length || r.unusedAllow.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
