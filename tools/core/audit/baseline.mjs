// Audit baseline: findings a legacy app accepts for now, so it can adopt the audit and fail only on
// new ones. An entry is rule + property + value + theme + route path: stable across runs (no
// selectors, counts or ports), so moving an element does not make an accepted finding "new".
import { existsSync, readFileSync } from 'node:fs';
import { writeJson } from './json.mjs';

/** The key of one finding in one theme on one route. */
export const baselineKey = (e) => [e.rule, e.property, e.value, e.theme, e.path].join('\u0000');

/** Read a baseline file; a missing file is an empty baseline. */
export function readBaseline(file) {
  if (!existsSync(file)) return { exists: false, entries: [] };
  const json = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(json.entries)) throw new Error(`${file} is not a magik audit baseline (no "entries" list)`);
  return { exists: true, entries: json.entries };
}

/** Baseline entries for every occurrence of the runs. */
export function entriesOf(runs) {
  const map = new Map();
  for (const run of runs) {
    for (const f of run.findings) {
      const e = { rule: f.rule, property: f.property, value: f.value, theme: run.theme, path: run.path };
      map.set(baselineKey(e), e);
    }
  }
  return [...map.values()].sort((a, b) => (baselineKey(a) < baselineKey(b) ? -1 : 1));
}

/** Write the baseline of these runs. */
export function writeBaseline(file, runs, { package: pkg, version }) {
  const entries = entriesOf(runs);
  writeJson(file, {
    $comment: 'Known `magik audit` findings, accepted for now: the audit fails only on findings not listed here. Written by `magik audit --update-baseline`; review changes to this file like code, and shrink it.',
    package: pkg,
    version,
    entries,
  });
  return entries.length;
}

/**
 * Drop the baselined occurrences from each run.
 * @returns {{ runs: object[], known: number, fixed: object[] }} fixed: entries nothing matched any more
 */
export function applyBaseline(runs, entries) {
  const keys = new Set(entries.map(baselineKey));
  const used = new Set();
  let known = 0;
  const out = runs.map((run) => ({
    ...run,
    findings: run.findings.filter((f) => {
      const k = baselineKey({ ...f, theme: run.theme, path: run.path });
      if (!keys.has(k)) return true;
      used.add(k);
      known++;
      return false;
    }),
  }));
  // only entries of the themes and paths this run covered can be called fixed
  const covered = new Set(runs.map((r) => `${r.theme}\u0000${r.path}`));
  const fixed = entries.filter((e) => !used.has(baselineKey(e)) && covered.has(`${e.theme}\u0000${e.path}`));
  return { runs: out, known, fixed };
}
