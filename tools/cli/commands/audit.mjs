// Playwright is loaded lazily inside run(): every `magik` call imports this module to build the
// help, and most projects run the other commands without a browser installed.
import { resolve } from 'node:path';
import { projectRoot } from '../../core/gap.mjs';
import { themesOf, UsageError } from '../../core/tokens.mjs';
import { CliError } from '../errors.mjs';

export const name = 'audit';
export const summary = 'Open the running app in Chromium in every theme and report what it renders outside Magik (colours, fonts, radii, shadows, classes).';
export const usage = 'magik audit <url|folder>… [--routes /,/settings] [--themes <list>] [--viewport 1280x800] [--mobile] [--wait <selector|ms>] [--screenshots <dir>] [--axe] [--baseline <file> [--update-baseline]]';
export const options = [
  { name: 'routes', value: '<paths>', summary: 'Comma-separated paths appended to each base URL (default: the URL as given).' },
  { name: 'themes', value: '<list>', summary: 'Themes to audit, comma-separated (default all: dark-cool, light-cool, dark-warm, light-warm).' },
  { name: 'viewport', value: '<WxH>', summary: 'Viewport size (default 1280x800).' },
  { name: 'mobile', summary: 'Also audit at 390x844.' },
  { name: 'wait', value: '<selector|ms>', summary: 'After load: wait for this selector, or this many milliseconds.' },
  { name: 'screenshots', value: '<dir>', summary: 'Save a full-page PNG per route × theme × viewport (for a human or a vision-model review).' },
  { name: 'axe', summary: 'Also run axe (from @axe-core/playwright or axe-core in your project) in each theme: contrast differs per theme.' },
  { name: 'max-findings', value: '<n>', summary: 'Finding groups to print (default 30 in text, all with --json).' },
  { name: 'baseline', value: '<file>', summary: 'Known findings accepted for now: only new ones are reported and fail.' },
  { name: 'update-baseline', summary: 'Write the current findings to the --baseline file and exit 0.' },
  { name: 'strict', summary: 'Warnings fail too (exit 1).' },
];
export const examples = [
  'magik audit http://localhost:5173 --routes /,/settings',
  'magik audit dist --themes dark-cool,light-cool --mobile',
  'magik audit http://localhost:4173 --baseline magik-audit-baseline.json --update-baseline',
  'magik audit http://localhost:4173 --axe --screenshots audit-shots --json',
];

const list = (v) => String(v).split(',').map((s) => s.trim()).filter(Boolean);

/** @type {(args: any, ctx: any) => Promise<number>} */
export async function run({ positional, opts }, { data, cwd, json, print, printJson }) {
  if (!positional.length) throw new UsageError(`Give the URL of the running app (or a built folder): ${usage}`);
  const themes = [...new Set(opts.themes ? list(opts.themes).flatMap((t) => themesOf(data, t)) : data.themes())];
  if (!themes.length) throw new UsageError('--themes needs at least one theme.');
  const { parseViewport, runAudit } = await import('../../core/audit/run.mjs');
  const viewports = [parseViewport(opts.viewport ?? '1280x800')];
  if (opts.mobile) viewports.push(parseViewport('390x844'));
  const max = opts['max-findings'] !== undefined ? Number(opts['max-findings']) : json ? Infinity : 30;
  if (!(max >= 0)) throw new UsageError('--max-findings takes a whole number.');
  if (opts['update-baseline'] && !opts.baseline) throw new UsageError('--update-baseline needs --baseline <file>.');
  const routes = opts.routes ? list(opts.routes) : undefined;
  const { EnvironmentError } = await import('../../core/audit/browser.mjs');
  const { applyBaseline, readBaseline, writeBaseline } = await import('../../core/audit/baseline.mjs');
  const { buildReport, formatReport } = await import('../../core/audit/report.mjs');

  let result;
  try {
    result = await runAudit({
      targets: positional,
      cwd,
      project: projectRoot(cwd),
      data,
      themes,
      routes,
      viewports,
      wait: opts.wait,
      screenshots: opts.screenshots,
      axe: Boolean(opts.axe),
      // progress for a person at a terminal; an agent (no TTY) gets only the report
      log: json || !process.stderr.isTTY ? () => {} : (s) => process.stderr.write(`  ${s}\n`),
    });
  } catch (e) {
    if (e instanceof EnvironmentError) throw new CliError(e.message, { code: 2, kind: 'environment' });
    throw e;
  }
  let { runs } = result;
  let baseline = null;
  if (opts.baseline) {
    const file = resolve(cwd, String(opts.baseline));
    if (opts['update-baseline']) {
      const n = writeBaseline(file, runs, { package: data.pkg().name, version: data.pkg().version });
      const msg = `Wrote ${n} baseline entr${n === 1 ? 'y' : 'ies'} to ${file}. Review it like code; the audit now fails only on new findings.`;
      if (json) printJson({ baseline: { file, entries: n } });
      else print(msg);
      return 0;
    }
    const b = readBaseline(file);
    const applied = applyBaseline(runs, b.entries);
    runs = applied.runs;
    baseline = { file: String(opts.baseline), exists: b.exists, known: applied.known, fixed: applied.fixed };
  }
  const report = buildReport({ runs, notes: result.notes, baseline, data, maxFindings: max, strict: Boolean(opts.strict), themes });
  if (json) printJson(report);
  else print(formatReport(report));
  return report.ok ? 0 : 1;
}
