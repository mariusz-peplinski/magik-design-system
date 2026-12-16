import { firstSentence, table } from '../../core/render.mjs';
import { listTokens } from '../../core/tokens.mjs';

export const name = 'tokens';
export const summary = 'List or search the design tokens (--mg-*) with their value per theme.';
export const usage = 'magik tokens [query] [--type <type>] [--group <group>] [--theme <theme>] [--limit <n>]';
export const options = [
  { name: 'type', value: '<type>', summary: 'Only this $type: color, dimension, duration, number, fontFamily, fontWeight, cubicBezier, typography.' },
  { name: 'group', value: '<group>', summary: 'Only this group or its subgroups (e.g. spacing, color.c, role).' },
  { name: 'theme', value: '<theme>', summary: 'dark-cool (default), light-cool, dark-warm, light-warm, or all.' },
  { name: 'limit', value: '<n>', summary: 'At most n tokens.' },
];
export const examples = ['magik tokens surface', 'magik tokens --type color --theme light-cool', 'magik tokens space --json'];

/** @type {(args: any, ctx: any) => number | void} */
export function run({ positional, opts }, { data, json, print, printJson }) {
  const query = positional.join(' ').trim() || undefined;
  const all = opts.theme === 'all';
  const theme = all ? 'dark-cool' : (opts.theme ?? 'dark-cool');
  const limit = opts.limit ? Number(opts.limit) : undefined;
  const r = listTokens(data, { query, type: opts.type, group: opts.group, theme, limit });
  if (json) {
    printJson(all ? { ...r, theme: 'all' } : r);
    return r.count ? 0 : 1;
  }
  if (!r.tokens.length) {
    print(`No token matches${query ? ` "${query}"` : ''}. Try a broader word, \`magik tokens --type color\`, or \`magik token nearest <value>\`.`);
    return 1;
  }
  const themes = data.themes();
  const head = all ? ['TOKEN', ...themes.map((t) => t.toUpperCase()), 'DESCRIPTION'] : ['TOKEN', `VALUE (${theme})`, 'DESCRIPTION'];
  // a type-scale step is used with the letter-spacing it names
  const about = (t, max) => `${firstSentence(t.description, max)}${t.letterSpacing ? ` + letter-spacing: ${t.letterSpacing}` : ''}`;
  const rows = r.tokens.map((t) =>
    all
      ? [t.name, ...themes.map((th) => (t.values ? t.values[th] : t.value)), about(t, 60)]
      : [t.name, t.value, about(t, 90)],
  );
  print(table([head, ...rows], { max: all ? [28, 12, 12, 12, 12, 60] : [28, 40] }));
  if (limit && r.count > r.tokens.length) print(`\n${r.tokens.length} of ${r.count}; raise --limit for more.`);
}
