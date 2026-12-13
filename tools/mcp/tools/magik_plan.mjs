// magik_plan: several UI intents in, per intent the component (with its docs-show id), the
// classes-only fallback or "Magik has nothing", and the tokens and rules that apply. One call
// instead of a search per intent (the batched-plan idea of Atlassian's ads_plan).
import { firstSentence, flat, levelLabel } from '../../core/render.mjs';
import { plan } from '../../core/search.mjs';

/** @param {{ v: any, data: import('../../core/data.mjs').Data }} ctx */
export default function define({ v, data }) {
  return {
    name: 'magik_plan',
    title: 'Plan the UI with Magik',
    description:
      'Start here, once per task. Give every UI intent at once ("primary action", "row actions menu", "loading state", "status badge"). ' +
      'Per intent it returns the Magik React component and its docs-show id, or the mg-* classes to use while no component exists, or says plainly that Magik has nothing (then compose and call magik_report_gap); ' +
      'plus the closest tokens and rules. Next: docs-show with the returned ids. For one token by meaning use magik_search_tokens; for a raw value, magik_nearest_token.',
    schema: v.object({
      intents: v.pipe(
        v.array(v.pipe(v.string(), v.minLength(2), v.maxLength(200))),
        v.minLength(1),
        v.maxLength(12),
        v.description('UI intents in plain words, one per element the task needs (1 to 12).'),
      ),
      limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(5), v.description('Results per category per intent (default 3).'))),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
    handler: ({ intents, limit = 3 }) => {
      const out = [];
      for (const p of plan(data, intents, { limit })) {
        const top = p.components[0];
        out.push(`## ${p.intent}`, `${p.verdict.kind}: ${p.verdict.message}`);
        if (p.components.length) {
          out.push(`Components: ${p.components.map((c) => `${c.name} (docs-show id: ${c.docsId}, ${c.score})`).join('; ')}`);
          if (top?.import) out.push(`Import: ${top.import}`);
        }
        const g = p.glossary.find((x) => x.status !== 'component');
        if (g?.status === 'classes') out.push(`Classes: ${g.classes.join(' ')}${g.note ? ` (${flat(g.note)})` : ''}`);
        if (p.tokens.length) out.push(`Tokens: ${p.tokens.map((t) => `${t.name} ${t.value}`).join('; ')}`);
        if (p.rules.length) out.push(...p.rules.map((r) => `- ${levelLabel(r.level)} [${r.id}] ${firstSentence(flat(r.text).replace(/\*\*/g, ''), 160)}`));
        out.push('');
      }
      return { content: [{ type: 'text', text: out.join('\n').trimEnd() }] };
    },
  };
}
