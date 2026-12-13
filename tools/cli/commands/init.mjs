import { applyPlan, findProject, PARTS, partsFlags, planInit, selectParts } from '../../core/init/index.mjs';
import { size } from '../../core/init/text.mjs';
import { table } from '../../core/render.mjs';
import { UsageError } from '../../core/tokens.mjs';

export const name = 'init';
export const summary = 'Prepare a project for AI coding agents: the Magik block in AGENTS.md, CLAUDE.md, .mcp.json; opt-in lint, hooks, skills, CI.';
export const usage = 'magik init [--lint] [--hooks] [--skills] [--ci] [--all] [--only <parts>] [--skip <parts>] [--dry-run | --check] [--cwd <dir>]';
export const options = [
  { name: 'cwd', value: '<dir>', summary: 'The project (default: the nearest folder with a package.json, from the current one up).' },
  { name: 'lint', summary: 'Also: oxlint.config.mts and stylelint.config.mjs when absent, and the lint scripts to add.' },
  { name: 'hooks', summary: 'Also: Claude Code hooks (check each edited file; full check before stopping) and permissions.deny on the guard files.' },
  { name: 'skills', summary: 'Also: the magik-ui skill (.claude/ and .agents/) and the read-only magik-reviewer subagent.' },
  { name: 'ci', summary: 'Also: .github/workflows/magik.yml and .github/CODEOWNERS, when absent.' },
  { name: 'all', summary: 'Every part.' },
  { name: 'only', value: '<parts>', summary: `Exactly these parts, comma-separated: ${PARTS.join(', ')}.` },
  { name: 'skip', value: '<parts>', summary: 'Leave these parts out.' },
  { name: 'dry-run', summary: 'Print what would change; write nothing.' },
  { name: 'check', summary: 'Write nothing; exit 1 when anything managed is missing or stale (run it in CI).' },
  { name: 'print-mcp', summary: 'Also print the MCP server config for Codex, Cursor and VS Code (not written).' },
  { name: 'write-scripts', summary: 'With --lint: add the missing lint, lint:fix and check scripts to package.json.' },
  { name: 'owner', value: '<@team>', summary: 'Owner written into a new .github/CODEOWNERS (default: a placeholder to replace).' },
];
export const examples = ['magik init', 'magik init --all --dry-run', 'magik init --check', 'magik init --hooks --skills --print-mcp', 'magik init --lint --write-scripts --json'];

const VERB = {
  write: { create: 'created', update: 'updated', unchanged: 'unchanged', skip: 'left alone', conflict: 'CONFLICT' },
  'dry-run': { create: 'would create', update: 'would update', unchanged: 'unchanged', skip: 'would leave', conflict: 'CONFLICT' },
  check: { create: 'missing', update: 'stale', unchanged: 'current', skip: 'current', conflict: 'CONFLICT' },
};

/** @type {(args: any, ctx: any) => number | void} */
export function run({ opts }, { data, cwd, json, print, printJson }) {
  if (opts.check && opts['dry-run']) throw new UsageError('--check and --dry-run do not go together: --check already writes nothing.');
  if (opts['write-scripts'] && !opts.lint && !opts.all && !String(opts.only ?? '').includes('lint')) {
    throw new UsageError('--write-scripts belongs to the lint part: add --lint.');
  }
  const mode = opts.check ? 'check' : opts['dry-run'] ? 'dry-run' : 'write';
  const parts = selectParts(opts);
  const project = findProject(typeof opts.cwd === 'string' ? opts.cwd : cwd);
  const plan = planInit({ project, data, parts, opts });
  const conflicts = plan.actions.filter((a) => a.action === 'conflict');
  const pending = plan.actions.filter((a) => a.action === 'create' || a.action === 'update');
  if (mode === 'write') applyPlan(plan);
  const ok = mode === 'check' ? !pending.length && !conflicts.length : !conflicts.length;
  const code = ok ? 0 : 1;

  if (json) {
    printJson({
      project: plan.project,
      package: plan.package,
      version: plan.version,
      mode,
      parts: plan.parts,
      ok,
      actions: plan.actions.map(({ part, path, kind, action, detail }) => ({ part, path, kind, action, detail })),
      block: plan.blockBytes === null ? null : { bytes: plan.blockBytes },
      notes: plan.notes,
      suggestions: mode === 'check' ? { scripts: null, codeowners: null, mcp: null } : plan.suggestions,
    });
    return code;
  }

  const verbs = VERB[mode];
  const out = [`magik init${mode === 'write' ? '' : ` --${mode}`}: ${plan.package} ${plan.version} in ${plan.project} (${plan.parts.join(', ')})`, ''];
  out.push(table(plan.actions.map((a) => [verbs[a.action], a.path, a.detail]), { gap: 3 }));
  if (mode !== 'check' && plan.suggestions.scripts) {
    out.push('', 'Add to package.json "scripts" (or run again with --write-scripts):');
    for (const [k, v] of Object.entries(plan.suggestions.scripts)) out.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
  }
  const ownersKept = plan.actions.find((a) => /CODEOWNERS$/.test(a.path) && a.action === 'skip');
  if (mode !== 'check' && plan.suggestions.codeowners && ownersKept) {
    out.push('', `You have ${ownersKept.path}; give the guard files an owner there:`, ...plan.suggestions.codeowners.trimEnd().split('\n').filter((l) => l.startsWith('/')).map((l) => `  ${l}`));
  }
  if (mode !== 'check' && plan.suggestions.mcp) out.push('', plan.suggestions.mcp.trimEnd());
  if (plan.notes.length) out.push('', 'Notes:', ...plan.notes.map((n) => `- ${n}`));
  const count = (act) => plan.actions.filter((a) => a.action === act).length;
  out.push('');
  if (mode === 'check') {
    out.push(ok ? `Current: everything managed matches ${plan.package} ${plan.version}.` : `${pending.length + conflicts.length} missing or stale. Run \`npx magik init${partsFlags(plan.parts) ? ` ${partsFlags(plan.parts)}` : ''}\` and commit the result.`);
  } else {
    const verb = mode === 'write' ? '' : 'would be ';
    out.push(
      `${count('create')} ${verb}created, ${count('update')} ${verb}updated, ${count('unchanged')} unchanged, ${count('skip')} left alone${conflicts.length ? `, ${conflicts.length} CONFLICT (fix by hand)` : ''}.` +
        (plan.blockBytes !== null ? ` Magik block: ${size(plan.blockBytes)}.` : ''),
    );
  }
  print(out.join('\n'));
  return code;
}
