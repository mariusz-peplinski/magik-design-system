// Check `agents`: the managed Magik block in the project's AGENTS.md is present and current.
// `magik init` owns that block, so this check asks init's own code (`checkInit` of
// tools/core/init/index.mjs, the same answer as `magik init --check`): the installed package's
// copy first, else the running doctor's, always against the installed package's data.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * @param {import('../index.mjs').Context} ctx
 */
export async function agentsCheck(ctx) {
  if (ctx.pkg.how === 'self') return { findings: [], notes: ['this is magik-design-system itself: no managed block'], detail: 'self' };
  let checkInit = null;
  for (const base of [...new Set([ctx.pkg.pkgRoot, ctx.engineRoot])]) {
    const file = join(base, 'tools', 'core', 'init', 'index.mjs');
    if (!existsSync(file)) continue;
    const mod = await import(pathToFileURL(file).href);
    if (typeof mod.checkInit === 'function') {
      checkInit = mod.checkInit;
      break;
    }
  }
  if (!checkInit) return { skippedReason: 'this magik-design-system has no `magik init` check (tools/core/init/index.mjs checkInit)', findings: [], notes: [] };
  let r;
  try {
    r = await checkInit({ cwd: ctx.root, root: ctx.pkg.pkgRoot });
  } catch (e) {
    return { skippedReason: `magik init could not check the project: ${e instanceof Error ? e.message : e}`, findings: [], notes: [] };
  }
  const items = r?.items ?? [];
  const findings = [];
  const agents = items.filter((i) => i.part === 'agents');
  if (!agents.length) agents.push({ part: 'agents', path: 'AGENTS.md', status: 'missing', detail: '' });
  for (const i of agents) {
    if (i.status === 'current') continue;
    const what =
      i.status === 'missing'
        ? `${i.path} has no Magik block: run \`npx magik init\` to add it (it gives agents the rules and the commands).`
        : `The Magik block in ${i.path} is not the one of the installed package (an upgrade, or a hand edit inside the markers): run \`npx magik init\`.${i.detail ? ` (${i.detail})` : ''}`;
    findings.push({ rule: 'doctor/agents', severity: 'error', file: i.path, line: null, column: null, message: what });
  }
  // the other files magik init manages: reported only when present and out of date
  for (const i of items.filter((x) => x.part !== 'agents' && x.status === 'stale')) {
    findings.push({ rule: 'doctor/agents', severity: 'warn', file: i.path, line: null, column: null, message: `${i.path} (magik init, part ${i.part}) is out of date: run \`npx magik init\`.${i.detail ? ` (${i.detail})` : ''}` });
  }
  const notes = [`magik init --check: ${items.map((i) => `${i.path} ${i.status}`).join(', ') || 'nothing to check'}`];
  return { findings, notes, detail: agents.map((i) => i.status).join(', ') };
}
