// magik_rules: the guidelines as rules (Fixed, Adjustable, Forbidden), filtered or searched.
import { flat, levelLabel } from '../../core/render.mjs';
import { listRules } from '../../core/query.mjs';

/** @param {{ v: any, data: import('../../core/data.mjs').Data }} ctx */
export default function define({ v, data }) {
  return {
    name: 'magik_rules',
    title: 'Magik design rules',
    description:
      'The design rules of docs/guidelines.md: Fixed (the brand, MUST / MUST NOT), Adjustable (a default and a range), Forbidden (anti-patterns). ' +
      'Read tier "fixed" once per task before writing UI; search with `query` ("shadow", "focus", "danger") to check one decision. ' +
      'Rules of one component are in its docs-show entry, not here.',
    schema: v.object({
      tier: v.optional(v.pipe(v.picklist(['fixed', 'adjustable', 'forbidden']), v.description('Only this tier.'))),
      query: v.optional(v.pipe(v.string(), v.maxLength(120), v.description('Fuzzy search in the rule text and topic.'))),
      topic: v.optional(v.pipe(v.string(), v.maxLength(40), v.description('Only this topic: Colour, Tokens, Depth, Type, Shape, Marks, ASCII, Motion, Accessibility…'))),
      limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(60), v.description('At most this many rules (default all that match).'))),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
    handler: ({ tier, query, topic, limit }) => {
      const r = listRules(data, { tier, query, topic, limit });
      const out = [`${r.rules.length} of ${r.count} rules${tier ? ` (${tier})` : ''}.`];
      if (!tier || tier === 'fixed') out.push(`Authority: ${flat(r.authority)}`);
      for (const x of r.rules) out.push(`- ${levelLabel(x.level)} [${x.id}] ${flat(x.text).replace(/\*\*/g, '')}`);
      if (!r.rules.length) out.push('No rule matches; drop a filter or search a broader word.');
      return { content: [{ type: 'text', text: out.join('\n') }] };
    },
  };
}
