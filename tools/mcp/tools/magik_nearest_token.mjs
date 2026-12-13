// magik_nearest_token: a raw value (colour, length, duration) to the token to use instead.
import { firstSentence } from '../../core/render.mjs';
import { nearestToken } from '../../core/tokens.mjs';

/** @param {{ v: any, data: import('../../core/data.mjs').Data }} ctx */
export default function define({ v, data }) {
  return {
    name: 'magik_nearest_token',
    title: 'Nearest Magik token for a value',
    description:
      'Map a raw value from a mockup or old code to the token to write instead. A colour (#hex, #hex with alpha, rgb()) gives the nearest colour tokens per theme by OKLab ΔE; ' +
      'a length (13px, 0.75rem) the nearest step per family (space, radius, control, size, font-size…); a duration (150ms) the nearest --mg-dur-*. ' +
      'Use it before writing any literal; never ship the literal. To find a token by meaning use magik_search_tokens.',
    schema: v.object({
      value: v.pipe(v.string(), v.minLength(1), v.maxLength(60), v.description('The raw value: "#ff0055", "rgb(30 32 36)", "13px", "0.75rem", "150ms".')),
      theme: v.optional(v.pipe(v.picklist([...data.themes(), 'all']), v.description('For a colour: one theme (default all four).'))),
      family: v.optional(v.pipe(v.string(), v.description('For a length: only this family (space, space-fine, radius, control, size, font-size, line-height).'))),
      limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(5), v.description('Matches per theme or family (default 2).'))),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
    handler: ({ value, theme = 'all', family, limit = 2 }) => {
      const r = nearestToken(data, value, { theme, family, limit });
      const out = [];
      if (r.kind === 'color') {
        out.push(`${r.input}${r.alpha !== undefined ? ` (alpha ${r.alpha}, composited over --mg-bg)` : ''}: nearest colour tokens by ΔE OK (<0.5 same, <5 near miss)`);
        const seen = new Map();
        for (const res of r.results) {
          const key = JSON.stringify(res.matches);
          if (seen.has(key)) {
            seen.get(key).themes.push(res.theme);
            continue;
          }
          seen.set(key, { themes: [res.theme], res });
        }
        for (const { themes, res } of seen.values()) {
          out.push(`${themes.join(', ')}: ${res.verdict}`);
          for (const m of res.matches) {
            out.push(`- ${m.name}${m.also.length ? ` (= ${m.also.join(', ')})` : ''} ${m.value} ΔE ${m.deltaE}: ${firstSentence(m.description, 120)}`);
          }
        }
      } else {
        out.push(`${r.input} = ${r.amount}${r.unit}: nearest steps per family`);
        for (const f of r.families) out.push(`- ${f.family}: ${f.nearest.map((s) => `${s.name} ${s.value} (${s.diff === 0 ? 'exact' : `${s.diff > 0 ? '+' : ''}${s.diff}`})`).join(', ')}`);
      }
      out.push(r.advice);
      return { content: [{ type: 'text', text: out.join('\n') }] };
    },
  };
}
