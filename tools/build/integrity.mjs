#!/usr/bin/env node
// Write manifest/integrity.json: a sha256 per shipped file of the directories in INTEGRITY_DIRS
// (tools/core/doctor/integrity.mjs: CSS, React build, tokens, lint, manifest but not this file,
// CLI, MCP server, doctor, scripts, types), deterministic and sorted. `magik doctor` recomputes it in a project and
// reports every file edited, added or removed inside node_modules/magik-design-system.
//
//   node tools/build/integrity.mjs [--root <package dir>] [--out <file>] [--check] [--quiet]
//
// Run it LAST in the build chain (after css, react, manifest and docs): any later write to those
// directories (or to tools/, bin/, scripts/) makes every install look tampered with. --check compares instead of writing and
// exits 1 on a difference (for CI of the design system itself).
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { INTEGRITY_FILE, computeIntegrity, verifyIntegrity } from '../core/doctor/integrity.mjs';
import { REPO, isMain, parseArgv } from './util.mjs';

/**
 * @param {{ root?: string, out?: string, quiet?: boolean }} [options]
 * @returns {{ file: string, files: number, changed: boolean }}
 */
export function writeIntegrity({ root = REPO, out, quiet = false } = {}) {
  const rec = computeIntegrity(resolve(root));
  const file = resolve(out ?? join(root, ...INTEGRITY_FILE.split('/')));
  const text = `${JSON.stringify(rec, null, 2)}\n`;
  const changed = !existsSync(file) || readFileSync(file, 'utf8') !== text;
  if (changed) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  if (!quiet) console.log(`integrity: ${Object.keys(rec.files).length} files of ${rec.dirs.join(', ')} -> ${file}${changed ? '' : ' (unchanged)'}`);
  return { file, files: Object.keys(rec.files).length, changed };
}

if (isMain(import.meta.url)) {
  try {
    const { opts } = parseArgv(process.argv.slice(2), ['check', 'quiet']);
    const root = resolve(String(opts.root ?? REPO));
    if (opts.check) {
      const r = verifyIntegrity(root);
      const lines = [
        ...r.changed.map((f) => `changed  ${f}`),
        ...r.missing.map((f) => `missing  ${f}`),
        ...r.extra.map((f) => `extra    ${f}`),
      ];
      console.log(r.status === 'ok' ? `integrity: ${r.total} files match ${INTEGRITY_FILE}` : `integrity: ${r.status}${r.error ? ` (${r.error})` : ''}\n${lines.join('\n')}`);
      process.exitCode = r.status === 'ok' ? 0 : 1;
    } else {
      writeIntegrity({ root, out: opts.out ? String(opts.out) : undefined, quiet: Boolean(opts.quiet) });
    }
  } catch (err) {
    console.error(`integrity: ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  }
}
