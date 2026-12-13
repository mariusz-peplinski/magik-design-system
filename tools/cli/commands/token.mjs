import { firstSentence, table } from '../../core/render.mjs';
import { nearestToken, UsageError } from '../../core/tokens.mjs';
import { CliError } from '../errors.mjs';

export const name = 'token';
export const summary = 'One token by name, or the nearest token for a raw value (`token nearest "#ff0055"`, `13px`, `150ms`).';
export const usage = 'magik token <--mg-name> | magik token nearest <value> [--theme <theme>] [--limit <n>] [--family <family>]';
export const options = [
  { name: 'theme', value: '<theme>', summary: 'For a colour: one theme instead of all four.' },
  { name: 'limit', value: '<n>', summary: 'Matches per theme or family (default 3).' },
  { name: 'family', value: '<family>', summary: 'For a length: only space, space-fine, radius, control, size, font-size, line-height…' },
];
export const examples = ['magik token nearest "#ff0055"', 'magik token nearest 13px --family space', 'magik token nearest "rgb(30 32 36)" --theme dark-cool --json', 'magik token --mg-surface'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ positional, opts }, { data, json, print, printJson }) {
  const [first, ...rest] = positional;
  if (!first) throw new UsageError(`Usage: ${usage}`);
  if (first !== 'nearest') {
    const nameOf = first.startsWith('--') ? first : `--mg-${first.replace(/^mg-/, '')}`;
    const t = data.tokens().find((x) => x.name === nameOf);
    if (!t) throw new CliError(`No token ${nameOf}. Search with \`magik tokens ${first.replace(/^-+(mg-)?/, '')}\`.`, { kind: 'not-found' });
    if (json) return printJson({ token: t });
    print(`${t.name}  (${t.type}, ${t.path})\n\n${t.description}\n`);
    print(table(data.themes().map((th) => [`  ${th}`, t.values[th], t.css?.[th] && t.css[th] !== t.values[th] ? `= ${t.css[th]}` : ''])));
    return;
  }
  const value = rest.join(' ').trim();
  if (!value) throw new UsageError('Give the value: magik token nearest "#1e2024" (or 13px, 0.75rem, 150ms).');
  const limit = opts.limit ? Number(opts.limit) : 3;
  if (!Number.isInteger(limit) || limit < 1) throw new UsageError('--limit takes a whole number from 1.');
  const r = nearestToken(data, value, { theme: opts.theme ?? 'all', limit, family: opts.family });
  if (json) return printJson(r);
  const out = [];
  if (r.kind === 'color') {
    out.push(`Nearest colour tokens to ${r.input}${r.alpha !== undefined ? ` (alpha ${r.alpha}, composited over --mg-bg)` : ''}, by ΔE OK (under 0.5 the same, under 5 a near miss):`, '');
    // themes with the same answer print once
    const groups = [];
    for (const res of r.results) {
      const key = JSON.stringify(res.matches);
      const g = groups.find((x) => x.key === key);
      if (g) g.themes.push(res.theme);
      else groups.push({ key, themes: [res.theme], res });
    }
    for (const g of groups) {
      out.push(`${g.themes.join(', ')}: ${g.res.verdict}`);
      out.push(
        table(
          g.res.matches.map((m) => [`  ${m.name}${m.also.length ? ` (= ${m.also.join(', ')})` : ''}`, m.value, `ΔE ${m.deltaE.toFixed(2)}`, firstSentence(m.description, 70)]),
        ),
        '',
      );
    }
  } else {
    out.push(`Nearest ${r.kind === 'duration' ? 'durations' : 'steps'} to ${r.input} (${r.amount}${r.unit}), per family:`, '');
    out.push(
      table(
        r.families.flatMap((f) =>
          f.nearest.map((s, i) => [i ? '' : `  ${f.family}`, s.name, s.value, s.diff === 0 ? 'exact' : `${s.diff > 0 ? '+' : ''}${s.diff}${r.unit}`]),
        ),
      ),
      '',
    );
  }
  out.push(r.advice);
  print(out.join('\n'));
}
