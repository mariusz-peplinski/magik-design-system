import { reportGap } from '../../core/gap.mjs';
import { search } from '../../core/search.mjs';
import { UsageError } from '../../core/tokens.mjs';

export const name = 'gap';
export const summary = 'Record what Magik lacked (a component, variant, token, unclear docs) in MAGIK-GAPS.md of your project.';
export const usage = 'magik gap "<what was missing>" [--component <Name>] [--context "<where, what you did instead>"] [--file <path>]';
export const options = [
  { name: 'component', value: '<Name>', summary: 'The component it concerns, if any.' },
  { name: 'context', value: '<text>', summary: 'Where you needed it and what you did instead.' },
  { name: 'file', value: '<path>', summary: 'Write here instead of MAGIK-GAPS.md in the project root (also MAGIK_GAPS_FILE).' },
];
export const examples = [
  'magik gap "date picker" --context "booking form; used a plain date input"',
  'magik gap "Button: no loading state" --component Button --json',
];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ positional, opts }, { data, cwd, env, json, version, print, printJson }) {
  const what = positional.join(' ').trim();
  if (!what) throw new UsageError(`Say what was missing: ${usage}`);
  const closest = search(data, what, { limit: 3 }).components.map((c) => c.name);
  const r = reportGap({ what, component: opts.component, context: opts.context, cwd, file: opts.file, version, closest, env });
  if (json) return printJson(r);
  print(
    r.duplicate
      ? `Already recorded in ${r.file} (${r.entry.id}).`
      : `${r.created ? 'Created' : 'Appended to'} ${r.file} (${r.entry.id}). Mention the gap in your report.`,
  );
}
