import { firstSentence, table } from '../../core/render.mjs';
import { CliError } from '../errors.mjs';

export const name = 'list';
export const summary = 'List the React components, grouped as the demo is.';
export const usage = 'magik list [--group <name>]';
export const options = [{ name: 'group', value: '<name>', summary: 'Only this group (its name or id, e.g. Actions).' }];
export const examples = ['magik list', 'magik list --group navigation --json'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ opts }, { data, json, print, printJson }) {
  const byName = new Map(data.components().map((c) => [c.name, c]));
  let groups = data.componentGroups();
  if (opts.group) {
    const g = String(opts.group).toLowerCase();
    groups = groups.filter((x) => x.id === g || x.name.toLowerCase() === g);
    if (!groups.length) {
      throw new CliError(`No group "${opts.group}". Groups: ${data.componentGroups().map((x) => x.name).join(', ')}.`, { kind: 'not-found' });
    }
  }
  const out = groups.map((g) => ({
    id: g.id,
    name: g.name,
    components: g.components.map((n) => byName.get(n)).filter(Boolean).map((c) => ({
      name: c.name,
      id: c.id,
      summary: c.summary,
      import: c.import,
      subcomponents: c.subcomponents.map((s) => s.name),
    })),
  }));
  if (json) return printJson({ count: out.reduce((n, g) => n + g.components.length, 0), groups: out });
  const rows = [];
  for (const g of out) {
    for (const c of g.components) {
      rows.push([g.name, c.name + (c.subcomponents.length ? ` (+${c.subcomponents.join(', ')})` : ''), firstSentence(c.summary ?? '', 100)]);
    }
  }
  print(table([['GROUP', 'COMPONENT', 'SUMMARY'], ...rows]));
  print('\nmagik show <Name> for props, rules and examples. Not here? magik search "<what you need>".');
}
