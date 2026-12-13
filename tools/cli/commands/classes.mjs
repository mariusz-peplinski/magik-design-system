import { table } from '../../core/render.mjs';
import { listClasses } from '../../core/query.mjs';

export const name = 'classes';
export const summary = 'The mg-* CSS classes: which component owns or renders each, and which demo block shows its markup.';
export const usage = 'magik classes [query] [--owner <Component>] [--limit <n>]';
export const options = [
  { name: 'owner', value: '<Component>', summary: 'Only the classes a component owns (Button owns mg-btn*).' },
  { name: 'limit', value: '<n>', summary: 'At most n classes.' },
];
export const examples = ['magik classes tag', 'magik classes --owner Menu', 'magik classes is-active --json'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ positional, opts }, { data, json, print, printJson }) {
  const query = positional.join(' ').trim() || undefined;
  const limit = opts.limit ? Number(opts.limit) : undefined;
  const r = listClasses(data, { query, owner: opts.owner, limit });
  if (json) {
    printJson(r);
    return r.classes.length || r.stateClasses.length ? 0 : 1;
  }
  if (!r.classes.length && !r.stateClasses.length) {
    print(`No class matches${query ? ` "${query}"` : ''}. Never invent an mg-* class; search the intent: magik search "<what you need>".`);
    return 1;
  }
  const out = [];
  if (r.classes.length) {
    out.push(
      table([
        ['CLASS', 'OWNER', 'RENDERED BY', 'DEMO (demo/index.html#…)'],
        ...r.classes.map((c) => [c.name, c.owner ?? '-', c.usedBy.join(', ') || '-', c.demoBlocks.slice(0, 4).join(', ') + (c.demoBlocks.length > 4 ? ', …' : '')]),
      ]),
    );
    if (limit && r.count > r.classes.length) out.push(`${r.classes.length} of ${r.count}; raise --limit for more.`);
    out.push('', 'A class with an owner: use the component and its props, not the class.');
  }
  if (r.stateClasses.length) {
    out.push('', 'State classes:');
    for (const s of r.stateClasses) {
      const how = s.setByScript ? 'set by js/magik.js' : s.demoOnly ? 'demo only: set the ARIA state or the component prop instead' : 'set from your code';
      out.push(`  ${s.name}: ${how}`);
      for (const e of s.exceptions ?? []) out.push(`    exception ${e.selector}: ${e.text}`);
    }
  }
  print(out.join('\n'));
}
