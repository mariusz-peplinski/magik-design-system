import { flat, levelLabel } from '../../core/render.mjs';
import { listRules } from '../../core/query.mjs';

export const name = 'rules';
export const summary = 'The guidelines as rules: Fixed (the brand), Adjustable (ranges), Forbidden (anti-patterns).';
export const usage = 'magik rules [query] [--tier fixed|adjustable|forbidden] [--level must|must-not|should|should-not] [--topic <topic>]';
export const options = [
  { name: 'tier', value: '<tier>', summary: 'fixed, adjustable or forbidden.' },
  { name: 'level', value: '<level>', summary: 'must, must-not, should or should-not.' },
  { name: 'topic', value: '<topic>', summary: 'A topic of the guidelines (Colour, Type, Motion…).' },
  { name: 'limit', value: '<n>', summary: 'At most n rules.' },
];
export const examples = ['magik rules --tier fixed', 'magik rules shadow', 'magik rules --tier adjustable --json'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ positional, opts }, { data, json, print, printJson }) {
  const query = positional.join(' ').trim() || undefined;
  const limit = opts.limit ? Number(opts.limit) : undefined;
  const r = listRules(data, { query, tier: opts.tier, level: opts.level, topic: opts.topic, limit });
  if (json) {
    printJson(r);
    return r.count ? 0 : 1;
  }
  if (!r.rules.length) {
    print(`No rule matches${query ? ` "${query}"` : ''}.`);
    return 1;
  }
  const out = [];
  let tier = '';
  for (const x of r.rules) {
    if (!query && x.tier !== tier) {
      tier = x.tier;
      out.push(`${out.length ? '\n' : ''}${tier.toUpperCase()}`);
    }
    out.push(`- ${levelLabel(x.level)} [${x.id}] ${flat(x.text).replace(/\*\*/g, '')}`);
  }
  if (!opts.tier || opts.tier === 'fixed') out.push('', `Authority: ${r.authority}`);
  print(out.join('\n'));
}
