// magik_search_tokens: tokens by name or meaning, fuzzy, with a per-term limit.
import { firstSentence } from '../../core/render.mjs';
import { listTokens } from '../../core/tokens.mjs';

/** @param {{ v: any, data: import('../../core/data.mjs').Data }} ctx */
export default function define({ v, data }) {
  const themes = data.themes();
  const types = [...new Set(data.tokens().map((t) => t.type))].sort();
  return {
    name: 'magik_search_tokens',
    title: 'Search Magik tokens',
    description:
      'Find --mg-* design tokens by name or meaning, one search per term ("surface", "hover", "danger", "space"), with the value in a theme and what the token is for. ' +
      'Fuzzy; `limit` applies per term. For a raw value you already have (#1e2024, 13px, 150ms) use magik_nearest_token instead. ' +
      'The term "*" lists every token (about 170): a last resort.',
    schema: v.object({
      terms: v.pipe(v.array(v.pipe(v.string(), v.minLength(1), v.maxLength(80))), v.minLength(1), v.maxLength(10), v.description('Search terms, each searched on its own.')),
      type: v.optional(v.pipe(v.picklist(types), v.description('Only tokens of this $type.'))),
      theme: v.optional(v.pipe(v.picklist(themes), v.description('Theme of the values shown (default dark-cool).'))),
      limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(30), v.description('Tokens per term (default 6).'))),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
    handler: ({ terms, type, theme = 'dark-cool', limit = 6 }) => {
      const out = [];
      for (const term of terms) {
        const r = listTokens(data, { query: term === '*' ? undefined : term, type, theme, limit: term === '*' ? undefined : limit });
        out.push(`## ${term} (${r.tokens.length} of ${r.count}, ${theme})`);
        if (!r.tokens.length) out.push('No token matches. Try a broader word or magik_nearest_token with a value.');
        for (const t of r.tokens) {
          const themed = t.values && term !== '*' ? ` (themed: ${themes.map((th) => t.values[th]).join(' / ')})` : '';
          const spacing = t.letterSpacing ? ` Use with letter-spacing: ${t.letterSpacing}.` : '';
          out.push(`- ${t.name} = ${t.value}${t.translucent ? ' (translucent)' : ''}${themed}: ${firstSentence(t.description, 140)}${spacing}`);
        }
        out.push('');
      }
      if (out.some((l) => l.includes('themed:'))) out.push(`Themed values are ${themes.join(' / ')}.`);
      return { content: [{ type: 'text', text: out.join('\n').trimEnd() }] };
    },
  };
}
