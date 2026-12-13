// The Magik block of a consumer's AGENTS.md: rendered from the installed package (version, rules,
// component index) and written between two markers, so `magik init` can replace it on every
// upgrade without touching anything the project wrote around it (the Next.js pattern).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { detectEol, fill, splitBom, template, toEol } from './text.mjs';

export const BEGIN = '<!-- BEGIN:magik-design-system -->';
export const END = '<!-- END:magik-design-system -->';

/** Trailing `<!-- ids: a b c -->` of a rules line. */
const IDS = /\s*<!--\s*ids:\s*([^>]*?)\s*-->\s*$/;

/**
 * The condensed hard rules (tools/templates/agents/rules.md): the lines as written into the block,
 * and the rule ids each line condenses plus the ids omitted on purpose (for the coverage test).
 */
export function condensedRules() {
  const raw = template('agents/rules.md').split('\n');
  const omitted = raw
    .filter((l) => l.startsWith('<!-- omitted:'))
    .flatMap((l) => l.replace(/^<!-- omitted:/, '').replace(/-->\s*$/, '').trim().split(/\s+/));
  const lines = raw.filter((l) => l.trim() && !l.startsWith('<!--'));
  return {
    lines: lines.map((l) => l.replace(IDS, '')),
    ids: lines.flatMap((l) => (l.match(IDS)?.[1] ?? '').split(/\s+/).filter(Boolean)),
    omitted,
  };
}

/**
 * The component index of manifest/agents-index.md without its generator comment and without the
 * lines the block already says in its own words (the training-data warning, the commands).
 */
export function compactIndex(data) {
  const file = join(data.dir, 'agents-index.md');
  if (!existsSync(file)) return '[Magik UI docs index]|root: ./node_modules/magik-design-system\n|(manifest/agents-index.md is missing from the installed package)';
  return readFileSync(file, 'utf8')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('<!--') && !l.startsWith('|IMPORTANT:') && !l.startsWith('|ask:'))
    .join('\n');
}

/**
 * The block, markers included, LF line ends, no trailing newline.
 * @param {import('../data.mjs').Data} data
 */
export function renderBlock(data) {
  const pkg = data.pkg();
  return fill(template('agents/block.md'), {
    package: pkg.name,
    version: pkg.version,
    rules: condensedRules().lines.join('\n'),
    index: compactIndex(data),
  }).trimEnd();
}

/** True when a text holds a Magik block (its BEGIN marker). */
export const hasBlock = (text) => text.includes(BEGIN);

/**
 * Put `block` into `text`: replace the block between the markers, or append it after a blank
 * line. Everything outside the markers stays byte for byte; the block takes the file's line ends.
 * @returns {{ text: string, replaced: boolean } | { error: string }}
 */
export function upsertBlock(text, block) {
  const [bom, body] = splitBom(text);
  const eol = detectEol(body);
  const b = toEol(block, eol);
  const start = body.indexOf(BEGIN);
  if (start >= 0) {
    const end = body.indexOf(END, start);
    if (end < 0) return { error: `has "${BEGIN}" but no "${END}" after it; fix the markers by hand` };
    if (body.indexOf(BEGIN, start + BEGIN.length) >= 0) return { error: 'has the Magik block twice; delete one copy by hand' };
    return { text: bom + body.slice(0, start) + b + body.slice(end + END.length), replaced: true };
  }
  if (!body.trim()) return { text: `${bom}${b}${eol}`, replaced: false };
  const sep = body.endsWith(eol + eol) ? '' : body.endsWith(eol) ? eol : eol + eol;
  return { text: `${bom}${body}${sep}${b}${eol}`, replaced: false };
}
