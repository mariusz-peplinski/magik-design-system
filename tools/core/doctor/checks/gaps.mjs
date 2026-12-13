// Check `gaps` (informational, never fails): how many entries MAGIK-GAPS.md holds and the three most
// recent, so a reviewer sees what the agent could not find in Magik.
import { existsSync, readFileSync } from 'node:fs';
import { gapsFile } from '../../gap.mjs';
import { relTo } from '../project.mjs';

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function gapsCheck(ctx) {
  const file = gapsFile({ cwd: ctx.root, env: ctx.env });
  if (!existsSync(file)) return { findings: [], notes: ['no MAGIK-GAPS.md: no gap recorded'], detail: '0 entries' };
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const entries = [...text.matchAll(/^## (\S+) — (.+)$/gm)].map((m) => ({ date: m[1], what: m[2].trim() }));
  const recent = [...entries].sort((a, b) => b.date.localeCompare(a.date) || a.what.localeCompare(b.what)).slice(0, 3);
  return {
    findings: [],
    notes: [`${relTo(ctx.root, file)}: ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}`, ...recent.map((e) => `${e.date.slice(0, 10)} ${e.what}`)],
    detail: `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}${recent.length ? `; latest: ${recent.map((e) => e.what).join('; ')}` : ''}`,
  };
}
