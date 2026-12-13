// The audit report: findings grouped across runs, summary counts by rule, and the compact text
// an agent reads (grouped by rule, worst first, each line with its fix).
import { groupFindings } from './check.mjs';

/**
 * @param {{ runs: any[], notes: string[], baseline?: { file: string, known: number, fixed: any[], exists: boolean } | null,
 *   data: import('../data.mjs').Data, maxFindings: number, strict?: boolean, themes: string[] }} options
 */
export function buildReport({ runs, notes, baseline = null, data, maxFindings, strict = false, themes }) {
  const findings = groupFindings(runs);
  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warning');
  const byRule = {};
  for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  const ms = runs.reduce((s, r) => s + r.ms, 0);
  return {
    package: data.pkg().name,
    version: data.pkg().version,
    ok: !errors.length && (!strict || !warnings.length),
    summary: {
      runs: runs.length,
      themes,
      ms,
      msPerRun: runs.length ? Math.round(ms / runs.length) : 0,
      elements: runs.reduce((s, r) => s + r.elements, 0),
      errors: errors.length,
      warnings: warnings.length,
      byRule: Object.fromEntries(Object.entries(byRule).sort(([a], [b]) => a.localeCompare(b))),
      baselined: baseline?.known ?? 0,
    },
    runs: runs.map(({ url, path, theme, viewport, elements, ms: t, screenshot, findings: f }) => ({ url, path, theme, viewport, elements, ms: t, findings: f.length, screenshot })),
    findings: findings.slice(0, maxFindings),
    truncated: Math.max(0, findings.length - maxFindings),
    baseline: baseline ? { file: baseline.file, exists: baseline.exists, known: baseline.known, fixed: baseline.fixed } : null,
    notes,
  };
}

const themesText = (list, all) => (all.length > 1 && all.every((t) => list.includes(t)) ? 'all themes' : list.join(', '));


/** Compact text, sized for an agent's context. */
export function formatReport(report) {
  const s = report.summary;
  const routes = new Set(report.runs.map((r) => r.url)).size;
  const viewports = new Set(report.runs.map((r) => r.viewport)).size;
  const out = [
    `magik audit: ${routes} route${routes === 1 ? '' : 's'} × ${s.themes.length} theme${s.themes.length === 1 ? '' : 's'} × ${viewports} viewport${viewports === 1 ? '' : 's'} = ${s.runs} runs in ${(s.ms / 1000).toFixed(1)} s (${(s.msPerRun / 1000).toFixed(1)} s per run)`,
  ];
  const rules = Object.entries(s.byRule).map(([r, n]) => `${r} ${n}`).join(', ');
  out.push(
    report.ok && !s.warnings ? 'CLEAN: nothing outside the design system.' : `${report.ok ? 'PASS' : 'FAIL'}: ${s.errors} error${s.errors === 1 ? '' : 's'}, ${s.warnings} warning${s.warnings === 1 ? '' : 's'} (finding groups; ${rules})`,
  );
  if (report.baseline) {
    out.push(`Baseline ${report.baseline.file}: ${report.baseline.exists ? `${report.baseline.known} known finding${report.baseline.known === 1 ? '' : 's'} not shown` : 'not found, so nothing is accepted yet'}${report.baseline.fixed.length ? `; ${report.baseline.fixed.length} entr${report.baseline.fixed.length === 1 ? 'y no longer occurs' : 'ies no longer occur'} (run --update-baseline to drop)` : ''}.`);
  }
  const allPaths = [...new Set(report.runs.map((r) => r.path))];
  for (const f of report.findings) {
    const where = [themesText(f.themes, s.themes)];
    if (allPaths.length > 1) where.push(f.paths.join(' '));
    const ids = f.ruleIds?.length ? ` [${f.ruleIds.join(', ')}]` : '';
    out.push('', `${f.severity === 'error' ? 'ERROR' : 'WARN '} ${f.rule}: ${f.property} ${f.value} ×${f.count} (${where.join('; ')}) → ${f.fix}${ids}`);
    if (f.examples.length) out.push(`      ${f.examples.map((e) => `${e.selector}${e.inline ? ' (inline style)' : ''}`).join(' · ')}`);
  }
  if (report.truncated) out.push('', `… ${report.truncated} more finding group${report.truncated === 1 ? '' : 's'} (--max-findings, or --json for all).`);
  const shots = report.runs.filter((r) => r.screenshot);
  if (shots.length) out.push('', `Screenshots (${shots.length}) for a human or a vision-model review: ${shots[0].screenshot.replace(/[\\/][^\\/]+$/, '')}`);
  if (report.notes.length) out.push('', ...report.notes.map((n) => `Note: ${n}`));
  return out.join('\n');
}
