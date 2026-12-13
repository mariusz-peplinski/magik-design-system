// Text views of manifest records, shared by the doc generator (tools/build/docs.mjs) and the CLI
// (`magik show`), so a generated file and a command print the same thing.

const LEVEL_LABEL = { must: 'MUST', 'must-not': 'MUST NOT', should: 'SHOULD', 'should-not': 'SHOULD NOT' };
export const levelLabel = (level) => LEVEL_LABEL[level] ?? level.toUpperCase();

/** First sentence of a paragraph (up to `max` characters). */
export function firstSentence(text, max = 200) {
  if (!text) return '';
  const flat = text.replace(/\s+/g, ' ').trim();
  const m = flat.match(/^(.+?[.!?])(\s|$)/);
  const s = m ? m[1] : flat;
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** Collapse whitespace. */
export const flat = (text) => (text ?? '').replace(/\s+/g, ' ').trim();

/** `"md" | "sm"` -> `'md'|'sm'`; drops `| undefined`. */
export function compactType(type) {
  return type
    .replace(/\s*\|\s*undefined\b/g, '')
    .replace(/\(string & \{\}\)/g, 'string')
    .replace(/"([^"]*)"/g, "'$1'")
    .replace(/\s*\|\s*/g, '|');
}

const escCell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

/**
 * One-line call signature: `Button({ variant?: 'primary'|… = 'secondary', … })`. `compact` drops
 * `= false` defaults and writes `boolean` as `bool`.
 */
export function signature(name, props, { compact = false } = {}) {
  const parts = props
    .filter((p) => p.name !== 'children')
    .map((p) => {
      let type = compactType(p.type);
      if (compact) type = type.replace(/\bboolean\b/g, 'bool');
      const def = p.default !== null && !(compact && p.default === 'false') ? ` = ${p.default}` : '';
      return `${p.name}${p.required ? '' : '?'}: ${type}${def}`;
    });
  if (props.some((p) => p.name === 'children')) parts.push('children');
  return parts.length ? `${name}({ ${parts.join(', ')} })` : `${name}()`;
}

/** Markdown props table. */
export function propsTable(props, { full = false } = {}) {
  if (!props.length) return '_No props of its own; native attributes pass through._';
  const rows = props.map(
    (p) =>
      `| ${p.name}${p.required ? ' (required)' : ''} | \`${escCell(compactType(p.type))}\` | ${p.default !== null ? `\`${escCell(p.default)}\`` : ''} | ${escCell(
        full ? flat(p.description) : firstSentence(p.description, 220),
      )} |`,
  );
  return ['| Prop | Type | Default | Description |', '|---|---|---|---|', ...rows].join('\n');
}

/** Usage rules as list lines. */
export const ruleLines = (rules) => rules.map((r) => `- ${levelLabel(r.level)}: ${flat(r.text)}`);

/** Alternative as a line: "Menu: when …" */
export function alternativeLine(a) {
  const detail = a.detail ? ` (${a.detail})` : '';
  return `- ${a.component ? `**${a.name}**` : a.name}${detail}: ${flat(a.when)}`;
}

/**
 * The markdown entry of one component: `manifest/components/<Name>.md` and `magik show <Name>`.
 * Compact by default; `full` adds every story snippet, full prop descriptions and the other stories.
 * @param {import('./data.mjs').Component} c
 * @param {{ full?: boolean, version?: string, header?: boolean, level?: number }} [options]
 */
export function componentMarkdown(c, { full = false, version = '', header = true, level = 1 } = {}) {
  const h = (n) => '#'.repeat(level + n - 1);
  const out = [];
  if (header) {
    out.push(
      `<!-- Generated from the component source by tools/build/docs.mjs${version ? ` (magik-design-system ${version})` : ''}. Do not edit: change the JSDoc in ${c.source} or its stories. -->`,
    );
  }
  out.push(`${h(1)} ${c.name}`);
  out.push('');
  if (c.summary) out.push(c.summary, '');
  const meta = [`\`${c.import}\``];
  if (c.group) meta.push(`group: ${c.group}`);
  meta.push(`Storybook id: \`${c.id}\``);
  out.push(meta.join(' · '), '');
  if (c.description) out.push(full ? c.description.trim() : firstSentence(c.description, 400), '');

  if (c.usage.useWhen.length) out.push(`${h(2)} Use when`, '', ...c.usage.useWhen.map((u) => `- ${flat(u)}`), '');
  if (c.usage.avoidWhen.length) out.push(`${h(2)} Avoid when`, '', ...c.usage.avoidWhen.map((u) => `- ${flat(u)}`), '');
  if (c.usage.alternatives.length) out.push(`${h(2)} Alternatives`, '', ...c.usage.alternatives.map(alternativeLine), '');
  if (c.usage.rules.length) out.push(`${h(2)} Rules`, '', ...ruleLines(c.usage.rules), '');

  out.push(`${h(2)} Props`, '', propsTable(c.props, { full }), '');
  if (!full) out.push('Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.', '');

  const manifestStories = c.stories.filter((s) => s.inManifest);
  const shown = full ? manifestStories : manifestStories.slice(0, 3);
  if (shown.length) {
    out.push(`${h(2)} Examples`, '');
    for (const s of shown) {
      out.push(`${h(3)} ${s.name}`, '');
      if (s.summary) out.push(s.summary, '');
      if (full && s.description && s.description !== s.summary) out.push(flat(s.description), '');
      if (s.snippet) out.push('```tsx', s.snippet, '```', '');
    }
  }
  const rest = c.stories.filter((s) => !s.testOnly && !shown.includes(s));
  if (rest.length) {
    out.push(`${h(2)} ${full ? 'Other stories' : 'More stories'}`, '');
    for (const s of rest) out.push(`- ${s.name}: ${flat(s.summary ?? '')}${s.inManifest ? '' : ' (variant, no snippet)'}`);
    out.push('');
  }

  for (const s of c.subcomponents) {
    out.push(`${h(2)} ${s.name}`, '');
    if (s.summary) out.push(s.summary, '');
    if (s.import) out.push(`\`${s.import}\``, '');
    if (full && s.description) out.push(s.description.trim(), '');
    if (s.usage.rules.length) out.push(...ruleLines(s.usage.rules), '');
    out.push(propsTable(s.props, { full }), '');
  }

  if (c.classes.length) {
    out.push(
      `${h(2)} Classes`,
      '',
      `Renders ${c.classes.map((x) => `\`${x}\``).join(', ')}. Use the props; never write these classes by hand next to the component.`,
      '',
    );
  }
  if (c.see.length) out.push(`${h(2)} See`, '', ...c.see.map((s) => `- ${s}`), '');
  return `${out.join('\n').trimEnd()}\n`;
}

/** Plain-text table for terminal output: rows of cells, padded columns. */
export function table(rows, { gap = 2, max = [] } = {}) {
  const cut = (s, n) => (n && s.length > n ? `${s.slice(0, n - 1)}…` : s);
  const cells = rows.map((r) => r.map((v, i) => cut(String(v ?? ''), max[i])));
  const widths = [];
  for (const r of cells) r.forEach((v, i) => (widths[i] = Math.max(widths[i] ?? 0, [...v].length)));
  return cells
    .map((r) => r.map((v, i) => (i === r.length - 1 ? v : v + ' '.repeat(widths[i] - [...v].length + gap))).join('').trimEnd())
    .join('\n');
}
