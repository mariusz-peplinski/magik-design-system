// magik_report_gap: what Magik lacked, appended to MAGIK-GAPS.md of the project being built.
import { reportGap } from '../../core/gap.mjs';
import { search } from '../../core/search.mjs';

/** @param {{ v: any, data: import('../../core/data.mjs').Data, cwd: string, env: Record<string, string | undefined>, version: string }} ctx */
export default function define({ v, data, cwd, env, version }) {
  return {
    name: 'magik_report_gap',
    title: 'Report a Magik gap',
    description:
      'Record something Magik lacked (a component, a variant, a token) or docs that were unclear, in MAGIK-GAPS.md at the root of the project being built. ' +
      'Call it when magik_plan says Magik has nothing or when you had to work around the docs, instead of improvising a one-off; then mention the gap in your answer. ' +
      'The same gap twice is recorded once.',
    schema: v.object({
      what: v.pipe(v.string(), v.minLength(3), v.maxLength(200), v.description('What was missing or unclear, in a few words: "date picker", "Button loading state".')),
      component: v.optional(v.pipe(v.string(), v.maxLength(60), v.description('The Magik component it concerns, if any.'))),
      context: v.optional(v.pipe(v.string(), v.maxLength(400), v.description('Where it was needed and what you did instead.'))),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    handler: ({ what, component, context }) => {
      const closest = search(data, what, { limit: 3 }).components.map((c) => c.name);
      const r = reportGap({ what, component, context, cwd, env, version, closest });
      const text = r.duplicate
        ? `Already recorded in ${r.file} (${r.entry.id}).`
        : `${r.created ? 'Created' : 'Appended to'} ${r.file} (${r.entry.id}). Mention the gap in your answer.`;
      return { content: [{ type: 'text', text }] };
    },
  };
}
