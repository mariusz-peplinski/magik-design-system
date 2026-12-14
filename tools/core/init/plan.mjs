// `magik init`: what to write into a consumer project so AI coding agents work with Magik, as a
// pure plan. --dry-run prints it, --check fails on it, --json returns it, and the write applies
// it; all four are views of the same list. Node built-ins only; no dates, so the output of a run
// depends only on the project and the installed package (running twice changes nothing).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { UsageError } from '../tokens.mjs';
import { hasBlock, renderBlock, upsertBlock } from './block.mjs';
import { detectEol, fill, jsonEqual, mergeJson, splitBom, size, template, toEol } from './text.mjs';

export const PARTS = ['agents', 'claude', 'mcp', 'lint', 'hooks', 'skills', 'ci'];
export const DEFAULT_PARTS = ['agents', 'claude', 'mcp'];
export const OPT_IN = ['lint', 'hooks', 'skills', 'ci'];

/** The line that marks a whole file as written and kept up to date by `magik init`. */
export const MANAGED = 'Managed by `magik init`';

/**
 * Claude Code permission rules that keep the agent's edit tools off the guard files: the lint
 * configs, the disable allow-list, the audit baseline, CI and .claude/ itself (hooks, settings).
 * A speed bump, not a lock: a shell command can still write them; CI and CODEOWNERS are the lock.
 */
export const GUARD_DENY = [
  'Edit(/oxlint.config.mts)',
  'Edit(/oxlint.config.ts)',
  'Edit(/stylelint.config.mjs)',
  'Edit(/.magik-disables.json)',
  'Edit(/magik-audit-baseline.json)',
  'Edit(/.github/workflows/**)',
  'Edit(/.claude/**)',
];

const OXLINT_CONFIGS = ['oxlint.config.mts', 'oxlint.config.ts', 'oxlint.config.js', 'oxlint.config.mjs', '.oxlintrc.json', '.oxlintrc.jsonc'];
const STYLELINT_CONFIGS = ['stylelint.config.mjs', 'stylelint.config.js', 'stylelint.config.cjs', 'stylelint.config.ts', '.stylelintrc', '.stylelintrc.json', '.stylelintrc.js', '.stylelintrc.mjs', '.stylelintrc.cjs', '.stylelintrc.yaml', '.stylelintrc.yml'];
const CODEOWNERS = ['.github/CODEOWNERS', 'CODEOWNERS', 'docs/CODEOWNERS'];

/**
 * The parts to manage from the options: --only, else the defaults plus --lint/--hooks/--skills/--ci
 * (or --all); then minus --skip. Returned in canonical order.
 * @param {Record<string, string | boolean>} opts
 */
export function selectParts(opts) {
  const list = (v, flag) => {
    const names = String(v).split(',').map((s) => s.trim()).filter(Boolean);
    const bad = names.filter((n) => !PARTS.includes(n));
    if (bad.length || !names.length) throw new UsageError(`--${flag} takes parts from: ${PARTS.join(', ')}${bad.length ? ` (not: ${bad.join(', ')})` : ''}.`);
    return names;
  };
  const set = new Set(opts.only ? list(opts.only, 'only') : opts.all ? PARTS : [...DEFAULT_PARTS, ...OPT_IN.filter((p) => opts[p])]);
  if (opts.skip) for (const p of list(opts.skip, 'skip')) set.delete(p);
  if (!set.size) throw new UsageError('Nothing left to manage: --skip removed every part.');
  return PARTS.filter((p) => set.has(p));
}

/** The flags that select the same parts again (for `magik init --check` in scripts and CI). */
export function partsFlags(parts) {
  if (parts.length === PARTS.length) return '--all';
  if (parts.length === DEFAULT_PARTS.length && DEFAULT_PARTS.every((p) => parts.includes(p))) return '';
  return `--only ${parts.join(',')}`;
}

/**
 * The project root: the nearest directory, from `start` up, with a package.json.
 * @param {string} start
 */
export function findProject(start) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, 'package.json'))) return dir;
    const up = dirname(dir);
    if (up === dir) throw new UsageError(`No package.json in ${resolve(start)} or above it. Run \`magik init\` in your project, or pass --cwd <project>.`);
    dir = up;
  }
}

/**
 * @typedef {{ part: string, path: string, kind: string, action: 'create'|'update'|'unchanged'|'skip'|'conflict',
 *   detail: string, before: string | null, after: string | null }} Action
 */

/**
 * Plan `magik init` for a project.
 * @param {{ project: string, data: import('../data.mjs').Data, parts: string[], opts?: Record<string, string | boolean> }} options
 */
export function planInit({ project, data, parts, opts = {} }) {
  const pkg = data.pkg();
  let projectPkg;
  try {
    projectPkg = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8').replace(/^﻿/, ''));
  } catch (e) {
    throw new UsageError(`Cannot read ${join(project, 'package.json')}: ${e instanceof Error ? e.message : e}`);
  }
  if (projectPkg?.name === pkg.name) {
    throw new UsageError(`${project} is ${pkg.name} itself. Run \`magik init\` in a project that uses it (or pass --cwd <project>).`);
  }
  const flags = partsFlags(parts);
  const vars = { package: pkg.name, version: pkg.version, checkFlags: flags ? ` ${flags}` : '' };
  /** @type {Action[]} */
  const actions = [];
  const notes = [];
  /** @type {{ scripts: Record<string, string> | null, codeowners: string | null, mcp: string | null }} */
  const suggestions = { scripts: null, codeowners: null, mcp: null };
  const read = (rel) => {
    const f = join(project, ...rel.split('/'));
    return existsSync(f) ? readFileSync(f, 'utf8') : null;
  };
  const exists = (rel) => existsSync(join(project, ...rel.split('/')));
  const add = (part, path, kind, action, detail, before, after) => actions.push({ part, path, kind, action, detail, before, after });

  /** A whole file the package keeps current; one without the MANAGED line is the project's. */
  const managedFile = (part, rel, content, detail) => {
    const cur = read(rel);
    if (cur === null) return add(part, rel, 'file', 'create', detail, null, content);
    if (!cur.includes(MANAGED)) return add(part, rel, 'file', 'skip', `yours (no "${MANAGED}" line), left alone`, cur, cur);
    const want = toEol(content, detectEol(cur));
    add(part, rel, 'file', cur === want ? 'unchanged' : 'update', detail, cur, want);
  };
  /** A starting point written only when absent: afterwards the project owns it. */
  const scaffold = (part, rel, content, detail, others = []) => {
    const present = [rel, ...others].find(exists);
    if (!present) return add(part, rel, 'scaffold', 'create', detail, null, content);
    const cur = read(present);
    add(part, present, 'scaffold', 'skip', present === rel ? 'exists (yours), left alone' : `you have ${present}, left alone`, cur, cur);
  };
  const jsonFile = (part, rel, mutate, detail) => {
    const cur = read(rel);
    const r = mergeJson(cur, mutate);
    if (r.error) return add(part, rel, 'json', 'conflict', r.error, cur, cur);
    add(part, rel, 'json', cur === null ? 'create' : r.changed ? 'update' : 'unchanged', detail, cur, r.text);
  };

  let blockBytes = null;
  const block = parts.includes('agents') || parts.includes('claude') ? renderBlock(data) : null;
  if (block) blockBytes = Buffer.byteLength(block, 'utf8');

  // 1. AGENTS.md: the managed block
  if (parts.includes('agents')) {
    const cur = read('AGENTS.md');
    const detail = `Magik block, ${size(blockBytes)}`;
    if (cur === null) add('agents', 'AGENTS.md', 'block', 'create', detail, null, `${block}\n`);
    else {
      const r = upsertBlock(cur, block);
      if ('error' in r) add('agents', 'AGENTS.md', 'block', 'conflict', r.error, cur, cur);
      else add('agents', 'AGENTS.md', 'block', r.text === cur ? 'unchanged' : 'update', r.replaced ? detail : `${detail}, added after your content`, cur, r.text);
    }
  }

  // 2. CLAUDE.md: Claude Code reads AGENTS.md by itself only when there is no CLAUDE.md
  if (parts.includes('claude')) {
    const cur = read('CLAUDE.md');
    if (cur === null) add('claude', 'CLAUDE.md', 'import', 'create', 'imports AGENTS.md', null, template('claude/CLAUDE.md'));
    else if (hasBlock(cur)) {
      const r = upsertBlock(cur, block);
      if ('error' in r) add('claude', 'CLAUDE.md', 'block', 'conflict', r.error, cur, cur);
      else add('claude', 'CLAUDE.md', 'block', r.text === cur ? 'unchanged' : 'update', 'holds the Magik block itself; kept current', cur, r.text);
    } else if (/^[ \t]*@(\.\/)?AGENTS\.md[ \t]*$/m.test(cur)) add('claude', 'CLAUDE.md', 'import', 'unchanged', 'imports AGENTS.md', cur, cur);
    else {
      const [bom, body] = splitBom(cur);
      const eol = detectEol(body);
      add('claude', 'CLAUDE.md', 'import', 'update', 'added @AGENTS.md at the top', cur, `${bom}@AGENTS.md${eol}${body.trim() ? eol : ''}${body}`);
    }
  }

  // 3. .mcp.json: the magik stdio server (project scope; Claude Code asks before it starts it)
  const script = `node_modules/${pkg.name}/bin/magik.mjs`;
  if (parts.includes('mcp')) {
    const server = { command: 'node', args: [`\${CLAUDE_PROJECT_DIR:-.}/${script}`, 'mcp'] };
    jsonFile(
      'mcp',
      '.mcp.json',
      (obj) => {
        if (obj.mcpServers !== undefined && (typeof obj.mcpServers !== 'object' || obj.mcpServers === null || Array.isArray(obj.mcpServers))) {
          throw new Error('"mcpServers" is not an object; fix it by hand');
        }
        obj.mcpServers ??= {};
        if (jsonEqual(obj.mcpServers.magik, server)) return false;
        obj.mcpServers.magik = server;
        return true;
      },
      'MCP server "magik" (stdio)',
    );
  }
  if (opts['print-mcp']) {
    suggestions.mcp = fill(template('mcp/snippets.md'), { script, scriptAbs: join(project, script).replace(/\\/g, '/') });
  }

  // 4. lint: configs only when absent; the scripts printed, or added with --write-scripts
  if (parts.includes('lint')) {
    scaffold('lint', 'oxlint.config.mts', fill(template('lint/oxlint.config.mts'), vars), 'Magik oxlint preset', OXLINT_CONFIGS.slice(1));
    scaffold('lint', 'stylelint.config.mjs', fill(template('lint/stylelint.config.mjs'), vars), 'Magik stylelint config', STYLELINT_CONFIGS.slice(1));
    if (projectPkg.stylelint && !STYLELINT_CONFIGS.some(exists)) notes.push('package.json has a "stylelint" key: stylelint reads that, not stylelint.config.mjs; merge the Magik config into it.');
    const scripts = JSON.parse(fill(template('lint/scripts.json'), vars));
    if (opts['write-scripts']) {
      const kept = [];
      jsonFile(
        'lint',
        'package.json',
        (obj) => {
          obj.scripts ??= {};
          let changed = false;
          for (const [k, v] of Object.entries(scripts)) {
            if (obj.scripts[k] === undefined) {
              obj.scripts[k] = v;
              changed = true;
            } else if (obj.scripts[k] !== v) kept.push(k);
          }
          return changed;
        },
        'scripts lint, lint:fix, check',
      );
      if (kept.length) notes.push(`package.json already has ${kept.map((k) => `"${k}"`).join(', ')}; left as they are. Magik's version: ${kept.map((k) => `"${k}": ${JSON.stringify(scripts[k])}`).join(', ')}`);
    } else suggestions.scripts = scripts;
    const deps = { ...projectPkg.dependencies, ...projectPkg.devDependencies };
    const missing = ['oxlint', 'stylelint'].filter((d) => !deps[d]);
    if (missing.length) notes.push(`Install the linters: npm i -D ${missing.join(' ')}`);
  }

  // 5. hooks: the two scripts, the hook entries and the guard-file deny rules
  if (parts.includes('hooks')) {
    managedFile('hooks', '.claude/hooks/magik-lint-file.mjs', fill(template('hooks/magik-lint-file.mjs'), vars), 'PostToolUse: checks each edited file');
    managedFile('hooks', '.claude/hooks/magik-stop.mjs', fill(template('hooks/magik-stop.mjs'), vars), 'Stop: full check once, blocks with findings');
    const hook = (file, timeout) => ({ type: 'command', command: 'node', args: [`\${CLAUDE_PROJECT_DIR}/.claude/hooks/${file}`], timeout });
    const wanted = {
      PostToolUse: { matcher: 'Edit|Write', hooks: [hook('magik-lint-file.mjs', 30)] },
      Stop: { hooks: [hook('magik-stop.mjs', 180)] },
    };
    jsonFile(
      'hooks',
      '.claude/settings.json',
      (obj) => {
        let changed = false;
        if (obj.hooks !== undefined && (typeof obj.hooks !== 'object' || obj.hooks === null || Array.isArray(obj.hooks))) throw new Error('"hooks" is not an object; fix it by hand');
        obj.hooks ??= {};
        for (const [event, group] of Object.entries(wanted)) {
          if (obj.hooks[event] !== undefined && !Array.isArray(obj.hooks[event])) throw new Error(`"hooks.${event}" is not a list; fix it by hand`);
          const list = (obj.hooks[event] ??= []);
          const ours = group.hooks[0];
          const name = ours.args[0].split('/').pop();
          const mentions = (h) => [h?.command, ...(Array.isArray(h?.args) ? h.args : [])].some((s) => typeof s === 'string' && s.includes(name));
          const gi = list.findIndex((g) => Array.isArray(g?.hooks) && g.hooks.some(mentions));
          if (gi < 0) {
            list.push(group);
            changed = true;
          } else if (list[gi].hooks.length === 1) {
            if (!jsonEqual(list[gi], group)) {
              list[gi] = group;
              changed = true;
            }
          } else {
            // our hook shares a group with yours: update only our entry, keep your matcher
            const hi = list[gi].hooks.findIndex(mentions);
            if (!jsonEqual(list[gi].hooks[hi], ours)) {
              list[gi].hooks[hi] = ours;
              changed = true;
            }
          }
        }
        if (obj.permissions !== undefined && (typeof obj.permissions !== 'object' || obj.permissions === null || Array.isArray(obj.permissions))) throw new Error('"permissions" is not an object; fix it by hand');
        obj.permissions ??= {};
        if (obj.permissions.deny !== undefined && !Array.isArray(obj.permissions.deny)) throw new Error('"permissions.deny" is not a list; fix it by hand');
        const deny = (obj.permissions.deny ??= []);
        for (const rule of GUARD_DENY) {
          if (!deny.includes(rule)) {
            deny.push(rule);
            changed = true;
          }
        }
        return changed;
      },
      'hooks PostToolUse + Stop, permissions.deny on the guard files',
    );
  }

  // 6. skills: the procedure skill (Claude Code and the .agents/ convention) and the reviewer
  if (parts.includes('skills')) {
    const skill = fill(template('skills/magik-ui/SKILL.md'), vars);
    managedFile('skills', '.claude/skills/magik-ui/SKILL.md', skill, 'skill: building or changing UI with Magik');
    managedFile('skills', '.agents/skills/magik-ui/SKILL.md', skill, 'the same skill for other agents');
    managedFile('skills', '.claude/agents/magik-reviewer.md', fill(template('skills/magik-reviewer.md'), vars), 'read-only reviewer subagent');
  }

  // 7. ci: the workflow and CODEOWNERS, only when absent
  if (parts.includes('ci')) {
    const auditTarget = projectPkg.scripts?.build ? 'dist' : 'http://127.0.0.1:4173/';
    scaffold('ci', '.github/workflows/magik.yml', fill(template('ci/magik.yml'), { ...vars, auditTarget }), 'CI: lint, typecheck, build, init --check, doctor, audit');
    const codeowners = fill(template('ci/CODEOWNERS'), { ...vars, owner: typeof opts.owner === 'string' ? opts.owner : '@your-org/design-system-owners' });
    scaffold('ci', '.github/CODEOWNERS', codeowners, 'guard files need a human owner', CODEOWNERS.slice(1));
    suggestions.codeowners = codeowners;
    const created = (p) => actions.some((a) => a.path === p && a.action === 'create');
    if (!opts.owner && created('.github/CODEOWNERS')) notes.push('The new CODEOWNERS names a placeholder owner (@your-org/design-system-owners): replace it, or run with --owner @you before it exists.');
    if (auditTarget === 'dist' && created('.github/workflows/magik.yml')) notes.push('.github/workflows/magik.yml audits the folder "dist" after `npm run build`: change it if your build writes elsewhere, or point it at a running server.');
  }

  if (parts.includes('hooks') && !parts.includes('agents') && !(read('AGENTS.md') ?? '').includes('BEGIN:magik-design-system')) {
    notes.push('Hooks without the Magik block in AGENTS.md: the hooks hand findings back, they do not tell the agent the rules. In our tests one model built with the system from hooks alone; a smaller one kept a conflicting request through 10 to 30 findings a session. Run `npx magik init` for the block.');
  }

  if ((parts.includes('mcp') || parts.includes('hooks')) && !exists(script)) {
    notes.push(`${script} is not in this project yet: install ${pkg.name} here, or the MCP server and the hooks cannot start.`);
  }
  return { project, package: pkg.name, version: pkg.version, parts, actions, notes, suggestions, blockBytes };
}

/** Write the create/update actions of a plan. */
export function applyPlan(plan) {
  for (const a of plan.actions) {
    if (a.action !== 'create' && a.action !== 'update') continue;
    const file = join(plan.project, ...a.path.split('/'));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, a.after ?? '', 'utf8');
  }
}

