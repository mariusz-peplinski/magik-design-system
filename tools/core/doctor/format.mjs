// Text views of a doctor result: the small report an agent reads after every stop, the one-line-
// per-finding view of --file (the edit hook forwards every line), and GitHub annotations (--ci
// --format github). Plain text, no colour.
import { firstSentence } from '../render.mjs';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const at = (f) => (f.file ? `${f.file}${f.line ? `:${f.line}${f.column ? `:${f.column}` : ''}` : ''}` : '(project)');

/** One line per check: pass / N findings / skipped + reason / error + reason. */
function checkLine(c, findings, width) {
  const mine = findings.filter((f) => f.check === c.id);
  const e = mine.filter((f) => f.severity === 'error').length;
  const w = mine.length - e;
  let text;
  if (c.status === 'error') text = `error: ${c.error}`;
  else if (c.status === 'skipped') text = `skipped: ${c.skippedReason}`;
  else if (!mine.length) text = `pass${c.detail ? ` (${c.detail})` : ''}`;
  else text = `${[e && plural(e, 'error'), w && plural(w, 'warning')].filter(Boolean).join(', ')}${c.detail ? ` (${c.detail})` : ''}`;
  return `  ${c.id.padEnd(width)}  ${text}`;
}

/**
 * Findings grouped by rule, worst first; the first message of a rule in full, the rest as their
 * first sentence (the lint messages carry the fix; it need not repeat). At most `max` findings.
 */
function findingLines(findings, max) {
  const groups = new Map();
  for (const f of findings) {
    if (!groups.has(f.rule)) groups.set(f.rule, []);
    groups.get(f.rule).push(f);
  }
  const order = [...groups.entries()].sort(
    ([ra, a], [rb, b]) => (a.some((f) => f.severity === 'error') ? 0 : 1) - (b.some((f) => f.severity === 'error') ? 0 : 1) || b.length - a.length || ra.localeCompare(rb),
  );
  const out = [];
  let shown = 0;
  for (const [rule, list] of order) {
    if (max && shown >= max) break;
    const e = list.filter((f) => f.severity === 'error').length;
    const w = list.length - e;
    out.push(`${rule}: ${[e && plural(e, 'error'), w && plural(w, 'warning')].filter(Boolean).join(', ')}`);
    list.forEach((f, i) => {
      if (max && shown >= max) return;
      out.push(`  ${at(f)}  ${i === 0 ? f.message : firstSentence(f.message, 160)}`);
      shown++;
    });
  }
  return { lines: out, shown };
}

/**
 * The text report.
 * @param {any} r result of runDoctor
 * @param {{ maxFindings?: number }} [options] 0 = all
 */
export function formatText(r, { maxFindings = 40 } = {}) {
  const { findings } = r;
  const max = maxFindings;
  const errors = r.summary.errors;
  const warnings = r.summary.warnings;
  const out = [];
  if (r.mode === 'files') {
    // the edit-hook view: findings only, one per line
    const problems = r.checks.filter((c) => c.status === 'error' || c.status === 'skipped');
    for (const c of problems) out.push(`magik doctor: ${c.id} ${c.status === 'error' ? `error: ${c.error}` : `skipped: ${c.skippedReason}`}`);
    const seen = new Set();
    const list = max ? findings.slice(0, max) : findings;
    for (const f of list) {
      out.push(`${at(f)}  ${f.rule}  ${seen.has(f.rule) ? firstSentence(f.message, 160) : f.message}`);
      seen.add(f.rule);
    }
    if (list.length < findings.length) out.push(`+${findings.length - list.length} more (--max-findings 0 shows all)`);
    if (!findings.length && !problems.length) out.push(`magik doctor: no findings (${r.notes.length ? r.notes.join('; ') : `${r.checks.map((c) => c.id).join(', ')}`})`);
    return `${out.join('\n')}\n`;
  }
  out.push(`magik doctor: magik-design-system ${r.version}, project ${r.root}`);
  const width = Math.max(...r.checks.map((c) => c.id.length));
  for (const c of r.checks) out.push(checkLine(c, findings, width));
  for (const n of r.notes) out.push(`  note: ${n}`);
  if (findings.length) {
    out.push('');
    const { lines, shown } = findingLines(findings, max);
    out.push(...lines);
    if (shown < findings.length) out.push(`+${findings.length - shown} more (--max-findings 0 shows all; --json lists every finding)`);
  }
  out.push('');
  const total = `${plural(errors, 'error')}, ${plural(warnings, 'warning')}`;
  const why =
    r.exitCode === 0
      ? warnings
        ? 'exit 0 (warnings do not fail outside --ci; fix them anyway)'
        : 'exit 0: clean'
      : r.exitCode === 1
        ? 'exit 1: fix the findings (never by disabling a rule), then run magik doctor again'
        : 'exit 2: a check could not run (see above); the result is incomplete';
  out.push(`${total}; ${why}.`);
  return `${out.join('\n')}\n`;
}

const esc = (s) => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escProp = (s) => esc(s).replace(/:/g, '%3A').replace(/,/g, '%2C');

/**
 * GitHub Actions annotations (::error / ::warning), then the per-check lines and the total.
 * @param {any} r
 */
export function formatGithub(r) {
  const out = [];
  for (const f of r.findings) {
    const props = [f.file && `file=${escProp(f.file)}`, f.line && `line=${f.line}`, f.column && `col=${f.column}`, `title=${escProp(f.rule)}`].filter(Boolean).join(',');
    out.push(`::${f.severity === 'error' ? 'error' : 'warning'} ${props}::${esc(f.message)}`);
  }
  const width = Math.max(...r.checks.map((c) => c.id.length));
  out.push(`magik doctor: magik-design-system ${r.version}, project ${r.root}`);
  for (const c of r.checks) out.push(checkLine(c, r.findings, width));
  out.push(`${plural(r.summary.errors, 'error')}, ${plural(r.summary.warnings, 'warning')}; exit ${r.exitCode}.`);
  return `${out.join('\n')}\n`;
}
