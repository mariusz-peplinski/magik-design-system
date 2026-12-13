// `magik gap` / MCP magik_report_gap: append what Magik lacked to MAGIK-GAPS.md in the consumer
// project, so the gaps reach the design system instead of becoming one-off code.
// Node built-ins only.
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const GAPS_FILE = 'MAGIK-GAPS.md';

export const GAPS_HEADER = `# Magik gaps

What the Magik Design System lacked while this project was built: a component, a variant, a token,
or docs that were unclear. Appended by \`npx magik gap\` (or the MCP tool \`magik_report_gap\`).
Send this file to the design system: each entry is a request, not a bug in this project.
`;

/**
 * The project root: the nearest directory, from \`cwd\` up, that holds package.json or .git.
 * Falls back to \`cwd\`.
 * @param {string} cwd
 */
export function projectRoot(cwd) {
  let dir = resolve(cwd);
  for (;;) {
    if (existsSync(join(dir, 'package.json')) || existsSync(join(dir, '.git'))) return dir;
    const up = dirname(dir);
    if (up === dir) return resolve(cwd);
    dir = up;
  }
}

/**
 * Where the gaps go: an explicit file, then MAGIK_GAPS_FILE, then MAGIK-GAPS.md in the project root.
 * @param {{ cwd: string, file?: string, env?: Record<string, string | undefined> }} options
 */
export function gapsFile({ cwd, file, env = process.env }) {
  const explicit = file ?? env.MAGIK_GAPS_FILE;
  if (explicit) {
    const p = resolve(cwd, explicit);
    return existsSync(p) && statSync(p).isDirectory() ? join(p, GAPS_FILE) : p;
  }
  return join(projectRoot(cwd), GAPS_FILE);
}

const oneLine = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

/**
 * Append one gap. The same what + component + context twice is recorded once.
 * @param {{ what: string, component?: string, context?: string, cwd: string, file?: string,
 *   version: string, closest?: string[], now?: Date, env?: Record<string, string | undefined> }} options
 */
export function reportGap({ what, component, context, cwd, file, version, closest = [], now = new Date(), env }) {
  const text = oneLine(what);
  if (!text) throw new Error('Say what was missing: magik gap "<what was missing>"');
  const target = gapsFile({ cwd, file, env });
  const id = `gap-${createHash('sha1')
    .update([text.toLowerCase(), oneLine(component).toLowerCase(), oneLine(context).toLowerCase()].join('\n'))
    .digest('hex')
    .slice(0, 8)}`;
  const date = now.toISOString().replace(/:\d\d\.\d{3}Z$/, 'Z');
  const entry = {
    id,
    date,
    what: text,
    component: oneLine(component) || null,
    context: oneLine(context) || null,
    version,
    closest,
  };
  const created = !existsSync(target);
  const current = created ? '' : readFileSync(target, 'utf8');
  if (current.includes(`<!-- ${id} -->`)) return { file: target, created: false, duplicate: true, entry };
  const block = [
    `## ${date} — ${text}`,
    `<!-- ${id} -->`,
    '',
    ...(entry.component ? [`- Component: ${entry.component}`] : []),
    ...(entry.context ? [`- Context: ${entry.context}`] : []),
    ...(closest.length ? [`- Closest in Magik: ${closest.join(', ')}`] : []),
    `- Magik: ${version}`,
    '',
  ].join('\n');
  if (created) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, `${GAPS_HEADER}\n${block}`, 'utf8');
  } else {
    appendFileSync(target, `${current.endsWith('\n') ? '' : '\n'}\n${block}`, 'utf8');
  }
  return { file: target, created, duplicate: false, entry };
}
