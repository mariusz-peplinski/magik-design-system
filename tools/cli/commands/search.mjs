import { firstSentence, flat, levelLabel, table } from '../../core/render.mjs';
import { search } from '../../core/search.mjs';
import { themesOf, UsageError } from '../../core/tokens.mjs';

export const name = 'search';
export const summary = 'Find the component, classes, tokens and rules for an intent; says plainly when Magik has nothing.';
export const usage = 'magik search "<intent>" [--limit <n>] [--theme <theme>]';
export const options = [
  { name: 'limit', value: '<n>', summary: 'Results per category (default 5).' },
  { name: 'theme', value: '<theme>', summary: 'Theme of the token values shown (default dark-cool).' },
];
export const examples = ['magik search "primary button"', 'magik search "date picker"', 'magik search "hover background" --json'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ positional, opts }, { data, json, print, printJson }) {
  const query = positional.join(' ').trim();
  if (!query) throw new UsageError(`Say what you need: ${usage}`);
  const limit = opts.limit ? Number(opts.limit) : 5;
  if (!Number.isInteger(limit) || limit < 1) throw new UsageError('--limit takes a whole number from 1.');
  const theme = opts.theme ?? 'dark-cool';
  themesOf(data, theme);
  const r = search(data, query, { limit, theme });
  if (json) {
    return printJson({
      query: r.query,
      terms: r.terms,
      verdict: r.verdict,
      components: r.components,
      glossary: r.glossary.map(({ terms, status, components, classes, demoBlocks, note, compose, score }) => ({
        terms,
        status,
        components,
        classes,
        demoBlocks,
        note: note ?? null,
        compose: compose ?? null,
        score,
      })),
      tokens: r.tokens,
      rules: r.rules,
    });
  }
  const out = [`${r.verdict.kind.toUpperCase()}: ${r.verdict.message}`, ''];
  if (r.components.length) {
    out.push('Components:', table(r.components.map((c) => ['  ' + c.name, c.score.toFixed(2), firstSentence(c.summary ?? '', 90)])), '');
  }
  const glossary = r.glossary.filter((g) => g.status !== 'component' || !r.components.some((c) => g.components.includes(c.name)));
  if (glossary.length) {
    out.push('Glossary:');
    for (const g of glossary) {
      const target =
        g.status === 'component'
          ? g.components.join(', ')
          : g.status === 'classes'
            ? `classes ${g.classes.join(' ')} (markup: demo/index.html${g.demoBlocks[0] ? `#${g.demoBlocks[0]}` : ''})`
            : `not in Magik${g.compose ? `; compose from ${g.compose}` : ''}`;
      out.push(`  ${g.terms.slice(0, 3).join(', ')} -> ${target}${g.note ? `. ${flat(g.note)}` : ''}`);
    }
    out.push('');
  }
  if (r.tokens.length) {
    out.push('Tokens:', table(r.tokens.map((t) => ['  ' + t.name, t.value, firstSentence(t.description, 70)])), '');
  }
  if (r.rules.length) {
    out.push('Rules:', table(r.rules.map((x) => ['  ' + x.id, levelLabel(x.level), firstSentence(flat(x.text).replace(/\*\*/g, ''), 80)])), '');
  }
  print(out.join('\n').trimEnd());
}
