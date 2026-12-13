import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findComponent } from '../../core/data.mjs';
import { componentMarkdown } from '../../core/render.mjs';
import { search } from '../../core/search.mjs';
import { UsageError } from '../../core/tokens.mjs';
import { CliError } from '../errors.mjs';

export const name = 'show';
export const summary = 'Print one component: import, props, rules, examples, classes (what manifest/components/<Name>.md holds).';
export const usage = 'magik show <Component> [--full]';
export const options = [{ name: 'full', summary: 'Every example, full prop descriptions and the long description.' }];
export const examples = ['magik show Button', 'magik show MenuItem', 'magik show Menu --full', 'magik show Button --json'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ positional, opts }, { data, root, json, version, print, printJson }) {
  const query = positional.join(' ').trim();
  if (!query) throw new UsageError(`Name a component: ${usage}. List them with \`magik list\`.`);
  const hit = findComponent(data, query);
  if (!hit) {
    const r = search(data, query, { limit: 3 });
    const closest = r.components.map((c) => c.name);
    const decided = r.verdict.kind === 'classes' || r.verdict.kind === 'missing';
    throw new CliError(
      decided
        ? `No component "${query}". ${r.verdict.message}`
        : `No component "${query}".${closest.length ? ` Closest: ${closest.join(', ')}.` : ''} List them with \`magik list\`, or search: \`magik search "${query}"\`.`,
      { kind: 'not-found', details: { closest, verdict: r.verdict } },
    );
  }
  const { component: c, subcomponent } = hit;
  if (json) return printJson({ component: c, ...(subcomponent ? { subcomponent: subcomponent.name } : {}) });
  if (subcomponent) print(`(${subcomponent.name} is part of ${c.name}.)\n`);
  const file = join(root, c.docs.markdown);
  if (!opts.full && existsSync(file)) return print(readFileSync(file, 'utf8').replace(/^<!--.*-->\n/, ''));
  print(componentMarkdown(c, { full: Boolean(opts.full), version, header: false }));
}
