// `magik init` as a library: plan, apply and check the agent setup of a consumer project.
// Used by tools/cli/commands/init.mjs and by `magik doctor` (checkInit). Node built-ins only.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openData, PKG_ROOT } from '../data.mjs';
import { applyPlan, DEFAULT_PARTS, findProject, GUARD_DENY, MANAGED, OPT_IN, PARTS, partsFlags, planInit, selectParts } from './plan.mjs';

export { applyPlan, DEFAULT_PARTS, findProject, GUARD_DENY, MANAGED, OPT_IN, PARTS, partsFlags, planInit, selectParts };
export { BEGIN, END, condensedRules, renderBlock, upsertBlock } from './block.mjs';

/** Status of a planned action as `checkInit` reports it. */
const STATUS = { create: 'missing', update: 'stale', conflict: 'stale', unchanged: 'current', skip: 'current' };

/**
 * The parts a project already uses: the defaults, plus each opt-in part whose files are there.
 * @param {string} project
 * @param {string} [pkgName]
 */
export function detectParts(project, pkgName = 'magik-design-system') {
  const has = (rel) => existsSync(join(project, ...rel.split('/')));
  const mentions = (rel) => has(rel) && readFileSync(join(project, ...rel.split('/')), 'utf8').includes(pkgName);
  const found = new Set(DEFAULT_PARTS);
  if (mentions('oxlint.config.mts') || mentions('oxlint.config.ts') || mentions('stylelint.config.mjs')) found.add('lint');
  if (has('.claude/hooks/magik-lint-file.mjs') || has('.claude/hooks/magik-stop.mjs')) found.add('hooks');
  if (has('.claude/skills/magik-ui/SKILL.md') || has('.claude/agents/magik-reviewer.md')) found.add('skills');
  if (has('.github/workflows/magik.yml')) found.add('ci');
  return PARTS.filter((p) => found.has(p));
}

/**
 * Is the agent setup of a project current with the installed package? Writes nothing.
 * Same answer as `magik init --check` (exit 1 when `ok` is false).
 * @param {{ cwd?: string, root?: string, parts?: string[] }} [options]
 *   cwd    a directory inside the project (default process.cwd()); the project is the nearest
 *          folder with a package.json from there up
 *   root   the design-system package root (default: the package this file is in)
 *   parts  parts to check (default: detectParts: agents, claude, mcp and the opt-in parts in use)
 * @returns {{ ok: boolean, project: string, version: string, parts: string[],
 *   items: { part: string, path: string, status: 'current'|'stale'|'missing', detail: string }[] }}
 */
export function checkInit({ cwd = process.cwd(), root = PKG_ROOT, parts } = {}) {
  const data = openData(root);
  const project = findProject(cwd);
  const use = parts ?? detectParts(project, data.pkg().name);
  const plan = planInit({ project, data, parts: use });
  const items = plan.actions.map((a) => ({ part: a.part, path: a.path, status: STATUS[a.action], detail: a.detail }));
  return { ok: items.every((i) => i.status === 'current'), project, version: plan.version, parts: use, items };
}
