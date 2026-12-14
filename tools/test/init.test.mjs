// `magik init`: what each part writes, idempotence, merging into the user's files (content around
// the block, other MCP servers and hooks, line endings), --check / --dry-run, and the hook scripts.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { openData } from '../core/data.mjs';
import { BEGIN, checkInit, condensedRules, END, GUARD_DENY, renderBlock, upsertBlock } from '../core/init/index.mjs';
import { FIXTURE, REPO, runCli, tempDir } from './helpers.mjs';

/** A consumer project: package.json plus optional files. */
function project(t, files = {}) {
  const dir = tempDir(t, 'magik-init-');
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'consumer-app', private: true, scripts: { build: 'vite build' } }, null, 2));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}

/** Every file under dir (relative path -> bytes as a string), for byte-exact comparisons. */
function snapshot(dir) {
  const out = {};
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out[relative(dir, p).replace(/\\/g, '/')] = readFileSync(p, 'latin1');
    }
  };
  walk(dir);
  return out;
}

const init = (dir, args = []) => runCli(['init', ...args], { cwd: dir, root: FIXTURE });
const read = (dir, rel) => readFileSync(join(dir, rel), 'utf8');

describe('magik init: default parts', () => {
  test('a fresh project gets AGENTS.md, CLAUDE.md and .mcp.json; --check is then clean', async (t) => {
    const dir = project(t);
    const r = await init(dir);
    assert.equal(r.code, 0, r.stderr);
    const agents = read(dir, 'AGENTS.md');
    assert.ok(agents.startsWith(BEGIN) && agents.trimEnd().endsWith(END));
    assert.match(agents, /Prefer retrieval-led reasoning/);
    assert.match(agents, /import 'magik-design-system\/dist\/magik\.css';/);
    assert.match(agents, /### Hard rules/);
    assert.equal(read(dir, 'CLAUDE.md'), '@AGENTS.md\n');
    const mcp = JSON.parse(read(dir, '.mcp.json'));
    assert.deepEqual(mcp.mcpServers.magik, { command: 'node', args: ['${CLAUDE_PROJECT_DIR:-.}/node_modules/magik-design-system/bin/magik.mjs', 'mcp'] });
    assert.match(r.stdout, /created\s+AGENTS\.md/);
    const check = await init(dir, ['--check']);
    assert.equal(check.code, 0, check.stdout);
  });

  // 3.75 KB since the block ends with "Before you report" (about 340 bytes): as a section of its
  // own the rendered check was run in 58 of 60 test sessions, as a clause of step 4 in 16 of 22
  test('the block stays small: under 3.75 KB with this manifest', () => {
    const bytes = Buffer.byteLength(renderBlock(openData(FIXTURE)));
    assert.ok(bytes < 3840, `block is ${bytes} bytes`);
  });

  test('content above and below an existing block is kept byte for byte', async (t) => {
    const above = '# My app\n\nOur own notes for agents.\n\n';
    const below = '\n\n## Deploys\n\nRun `npm run ship`.\n';
    const dir = project(t, { 'AGENTS.md': `${above}${BEGIN}\nold text\n${END}${below}` });
    assert.equal((await init(dir)).code, 0);
    const text = read(dir, 'AGENTS.md');
    assert.ok(text.startsWith(`${above}${BEGIN}\n<!-- Managed by`), text.slice(0, 200));
    assert.ok(text.endsWith(`${END}${below}`));
    assert.ok(!text.includes('old text'));
  });

  test('an AGENTS.md without a block gets it appended after a blank line', async (t) => {
    const dir = project(t, { 'AGENTS.md': '# Rules\n\nBe kind.\n' });
    await init(dir);
    const text = read(dir, 'AGENTS.md');
    assert.ok(text.startsWith(`# Rules\n\nBe kind.\n\n${BEGIN}`));
  });

  test('a stale block: --check exits 1, init updates it, --check exits 0', async (t) => {
    const dir = project(t);
    await init(dir);
    writeFileSync(join(dir, 'AGENTS.md'), read(dir, 'AGENTS.md').replace('### Protocol', '### Protocol (edited by hand)'));
    const stale = await init(dir, ['--check', '--json']);
    assert.equal(stale.code, 1);
    const j = stale.json();
    assert.equal(j.ok, false);
    assert.equal(j.mode, 'check');
    assert.deepEqual(j.actions.find((a) => a.path === 'AGENTS.md').action, 'update');
    assert.equal((await init(dir)).code, 0);
    assert.ok(!read(dir, 'AGENTS.md').includes('(edited by hand)'));
    assert.equal((await init(dir, ['--check'])).code, 0);
  });

  test('CRLF files stay CRLF', async (t) => {
    const dir = project(t, { 'AGENTS.md': '# Rules\r\n\r\nBe kind.\r\n', 'CLAUDE.md': '# Claude\r\n\r\nNotes.\r\n' });
    await init(dir);
    const agents = read(dir, 'AGENTS.md');
    assert.ok(agents.includes(`\r\n${BEGIN}\r\n`));
    assert.equal(agents.replace(/\r\n/g, '').includes('\n'), false, 'no bare LF');
    const claude = read(dir, 'CLAUDE.md');
    assert.ok(claude.startsWith('@AGENTS.md\r\n'), JSON.stringify(claude.slice(0, 40)));
    assert.equal(claude.replace(/\r\n/g, '').includes('\n'), false);
    const twice = snapshot(dir);
    await init(dir);
    assert.deepEqual(snapshot(dir), twice);
  });

  test('a CLAUDE.md that imports AGENTS.md is left alone; one that does not gets the import first', async (t) => {
    const a = project(t, { 'CLAUDE.md': 'Notes.\n\n@AGENTS.md\n' });
    await init(a);
    assert.equal(read(a, 'CLAUDE.md'), 'Notes.\n\n@AGENTS.md\n');
    const b = project(t, { 'CLAUDE.md': '# Claude notes\n' });
    await init(b);
    assert.equal(read(b, 'CLAUDE.md'), '@AGENTS.md\n\n# Claude notes\n');
  });

  test('.mcp.json: other servers, key order and indentation are kept', async (t) => {
    const before = { mcpServers: { github: { command: 'gh-mcp', args: [] } }, other: true };
    const dir = project(t, { '.mcp.json': `${JSON.stringify(before, null, 4)}\n` });
    await init(dir);
    const text = read(dir, '.mcp.json');
    assert.match(text, /^\{\n {4}"mcpServers"/);
    const j = JSON.parse(text);
    assert.deepEqual(j.mcpServers.github, before.mcpServers.github);
    assert.equal(j.other, true);
    assert.deepEqual(Object.keys(j.mcpServers), ['github', 'magik']);
  });

  test('invalid JSON is never overwritten', async (t) => {
    const dir = project(t, { '.mcp.json': '{ "mcpServers": { oops' });
    const r = await init(dir, ['--json']);
    assert.equal(r.code, 1);
    assert.equal(read(dir, '.mcp.json'), '{ "mcpServers": { oops');
    assert.equal(r.json().actions.find((a) => a.path === '.mcp.json').action, 'conflict');
  });

  test('--dry-run writes nothing and reports what it would do', async (t) => {
    const dir = project(t, { 'AGENTS.md': '# Rules\n' });
    const before = snapshot(dir);
    const r = await init(dir, ['--dry-run', '--all']);
    assert.equal(r.code, 0);
    assert.deepEqual(snapshot(dir), before);
    assert.match(r.stdout, /would create/);
  });

  test('running twice is byte-identical, every part', async (t) => {
    const dir = project(t);
    assert.equal((await init(dir, ['--all'])).code, 0);
    const first = snapshot(dir);
    const again = await init(dir, ['--all', '--json']);
    assert.ok(again.json().actions.every((a) => a.action === 'unchanged' || a.action === 'skip'), JSON.stringify(again.json().actions));
    assert.deepEqual(snapshot(dir), first);
    assert.equal((await init(dir, ['--check', '--all'])).code, 0);
  });

  test('refuses to run in the design-system package itself', async () => {
    const r = await runCli(['init', '--dry-run'], { cwd: REPO, root: FIXTURE });
    assert.equal(r.code, 2);
    assert.match(r.stderr, /magik-design-system itself/);
  });

  test('--check and --dry-run together are a usage error', async (t) => {
    assert.equal((await init(project(t), ['--check', '--dry-run'])).code, 2);
  });
});

describe('magik init: opt-in parts', () => {
  test('--hooks merges into .claude/settings.json and keeps the user hooks and permissions', async (t) => {
    const settings = {
      permissions: { allow: ['Bash(npm test)'], deny: ['Read(.env)'] },
      hooks: {
        PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'node', args: ['guard.mjs'] }] }],
        PostToolUse: [{ matcher: 'Edit|Write', hooks: [{ type: 'command', command: 'prettier-hook' }] }],
      },
    };
    const dir = project(t, { '.claude/settings.json': `${JSON.stringify(settings, null, 2)}\n` });
    assert.equal((await init(dir, ['--hooks'])).code, 0);
    const j = JSON.parse(read(dir, '.claude/settings.json'));
    assert.deepEqual(j.permissions.allow, ['Bash(npm test)']);
    assert.equal(j.permissions.deny[0], 'Read(.env)');
    for (const d of GUARD_DENY) assert.ok(j.permissions.deny.includes(d), d);
    assert.deepEqual(j.hooks.PreToolUse, settings.hooks.PreToolUse);
    const post = j.hooks.PostToolUse.flatMap((g) => g.hooks);
    assert.ok(post.some((h) => h.command === 'prettier-hook'), 'the user hook stays');
    assert.ok(post.some((h) => h.args?.[0] === '${CLAUDE_PROJECT_DIR}/.claude/hooks/magik-lint-file.mjs'));
    assert.ok(j.hooks.Stop.flatMap((g) => g.hooks).some((h) => h.args?.[0] === '${CLAUDE_PROJECT_DIR}/.claude/hooks/magik-stop.mjs'));
    assert.match(read(dir, '.claude/hooks/magik-lint-file.mjs'), /Managed by `magik init`/);
    // again: nothing changes, nothing is duplicated
    const before = snapshot(dir);
    await init(dir, ['--hooks']);
    assert.deepEqual(snapshot(dir), before);
  });

  test('--lint writes configs only when absent; --write-scripts adds only missing scripts', async (t) => {
    const dir = project(t, { 'stylelint.config.mjs': 'export default { rules: {} };\n' });
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'consumer-app', scripts: { lint: 'eslint .' } }, null, 2));
    const r = await init(dir, ['--lint', '--write-scripts', '--json']);
    assert.equal(r.code, 0, r.stderr);
    assert.equal(read(dir, 'stylelint.config.mjs'), 'export default { rules: {} };\n');
    assert.match(read(dir, 'oxlint.config.mts'), /import magik from 'magik-design-system\/oxlint';/);
    const pkg = JSON.parse(read(dir, 'package.json'));
    assert.equal(pkg.scripts.lint, 'eslint .', 'an existing script is never replaced');
    assert.ok(pkg.scripts['lint:fix'] && pkg.scripts.check);
  });

  test('--skills and --ci write their files; a user-owned file with the same name is left alone', async (t) => {
    const dir = project(t, { '.github/CODEOWNERS': '* @someone\n', '.claude/agents/magik-reviewer.md': 'my own reviewer\n' });
    const r = await init(dir, ['--skills', '--ci', '--json']);
    assert.equal(r.code, 0);
    assert.match(read(dir, '.claude/skills/magik-ui/SKILL.md'), /^---\nname: magik-ui/);
    assert.match(read(dir, '.agents/skills/magik-ui/SKILL.md'), /^---\nname: magik-ui/);
    assert.equal(read(dir, '.claude/agents/magik-reviewer.md'), 'my own reviewer\n');
    assert.equal(read(dir, '.github/CODEOWNERS'), '* @someone\n');
    assert.match(read(dir, '.github/workflows/magik.yml'), /npx magik init --check --all|npx magik init --check --only/);
  });
});

describe('checkInit (used by magik doctor)', () => {
  test('shape: { ok, items: [{ part, path, status, detail }] }', async (t) => {
    const dir = project(t);
    const missing = checkInit({ cwd: dir, root: FIXTURE });
    assert.equal(missing.ok, false);
    assert.deepEqual(
      missing.items.map((i) => [i.part, i.path, i.status]),
      [
        ['agents', 'AGENTS.md', 'missing'],
        ['claude', 'CLAUDE.md', 'missing'],
        ['mcp', '.mcp.json', 'missing'],
      ],
    );
    for (const i of missing.items) assert.deepEqual(Object.keys(i).sort(), ['detail', 'part', 'path', 'status']);
    await init(dir, ['--hooks']);
    const current = checkInit({ cwd: dir, root: FIXTURE });
    assert.equal(current.ok, true);
    assert.ok(current.items.some((i) => i.part === 'hooks'), 'installed opt-in parts are detected');
    writeFileSync(join(dir, 'AGENTS.md'), read(dir, 'AGENTS.md').replace('Protocol', 'Protokol'));
    assert.equal(checkInit({ cwd: dir, root: FIXTURE }).items.find((i) => i.part === 'agents').status, 'stale');
  });
});

describe('hooks and the block', () => {
  test('hooks without the block: init says they are not a substitute; with the block it says nothing', async (t) => {
    const dir = project(t);
    const alone = await init(dir, ['--only', 'hooks']);
    assert.equal(alone.code, 0, alone.stderr);
    assert.match(alone.stdout, /Hooks without the Magik block in AGENTS\.md/);
    const both = await init(project(t), ['--hooks']);
    assert.doesNotMatch(both.stdout, /Hooks without the Magik block/);
    assert.equal((await init(dir)).code, 0);
    assert.doesNotMatch((await init(dir, ['--only', 'hooks'])).stdout, /Hooks without the Magik block/, 'the block is there now');
  });

  test('the Stop hook leaves the agents check to init --check and CI', (t) => {
    assert.match(readFileSync(join(REPO, 'tools', 'templates', 'hooks', 'magik-stop.mjs'), 'utf8'), /runDoctor\(project, doctor, \['--skip', 'agents'\]/);
  });
});

describe('the condensed rules', () => {
  test('every rule of rules.json is condensed into the block or listed as omitted, and every id exists', () => {
    const { ids, omitted } = condensedRules();
    for (const root of [FIXTURE, REPO]) {
      const rules = openData(root).rules();
      const known = new Set(rules.map((r) => r.id));
      for (const id of ids) assert.ok(known.has(id), `${id} is not in ${root}/manifest/rules.json`);
      for (const r of rules) {
        const covered = ids.includes(r.id) || omitted.some((o) => (o.endsWith('*') ? r.id.startsWith(o.slice(0, -1)) : o === r.id));
        assert.ok(covered, `${r.id} (${r.tier}) is neither condensed nor omitted`);
      }
    }
  });

  test('upsertBlock refuses a block that lost its END marker, or a doubled block', () => {
    assert.match(upsertBlock(`${BEGIN}\nhalf a block\n`, `${BEGIN}\nnew\n${END}`).error, /no "<!-- END/);
    assert.match(upsertBlock(`${BEGIN}\na\n${END}\n${BEGIN}\nb\n${END}\n`, `${BEGIN}\nnew\n${END}`).error, /twice/);
  });
});

describe('hook scripts', () => {
  test('the edit hook hands back design-system findings only, and counts the rest', async () => {
    const { designSystemFindings } = await import(pathToFileURL(join(REPO, 'tools', 'templates', 'hooks', 'magik-lint-file.mjs')).href);
    const unused = "src/App.tsx:2:49  no-unused-vars  Identifier 'Spinner' is imported but never used.";
    const undef = "src/App.tsx:31:23  react/jsx-no-undef  'Status' is not defined.";
    const emoji = "src/App.tsx:21:21  magik/no-emoji-icon  Emoji in UI text.";
    const leading = "src/app.css:26:14  magik/paired-leading  'font-size: var(--mg-text-title)' in a rule with no line-height.";
    const unix = 'src/App.tsx:4:8: Raw <button>: use <Button> [Error/magik/prefer-component]';
    const note = 'magik doctor: lint-css skipped: no stylelint config';
    // only other rules: nothing to hand back (the model is between two edits)
    assert.deepEqual(designSystemFindings([unused, undef]), { findings: [], others: 2 });
    assert.deepEqual(designSystemFindings([unused, note]), { findings: [], others: 1 });
    // mixed: the design-system lines stay, in order, in both output formats
    assert.deepEqual(designSystemFindings([unused, emoji, undef, leading, unix]), { findings: [emoji, leading, unix], others: 2 });
    for (const id of ['scan-disables', 'no-restricted-imports', 'react/forbid-component-props', 'typescript/ban-ts-comment', 'doctor/lint-config']) {
      assert.equal(designSystemFindings([`src/a.tsx:1:1  ${id}  text`]).findings.length, 1, id);
    }
    // lines without a position are kept when nothing was filtered
    assert.deepEqual(designSystemFindings([note]), { findings: [note], others: 0 });
  });

  const hook = (dir, script, payload) =>
    spawnSync(process.execPath, [join(dir, '.claude', 'hooks', script)], {
      input: JSON.stringify(payload),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
      timeout: 30_000,
    });

  test('edits outside the project, in node_modules or of other file types pass silently; Stop respects stop_hook_active', async (t) => {
    const dir = project(t);
    await init(dir, ['--hooks']);
    const base = { session_id: `test-${process.pid}-${Date.now()}`, cwd: dir, hook_event_name: 'PostToolUse', tool_name: 'Edit' };
    for (const file of [join(REPO, 'README.md'), join(dir, 'node_modules', 'x', 'a.tsx'), join(dir, 'notes.md')]) {
      const r = hook(dir, 'magik-lint-file.mjs', { ...base, tool_input: { file_path: file } });
      assert.equal(r.status, 0, `${file}: ${r.stderr}`);
    }
    const stop = hook(dir, 'magik-stop.mjs', { ...base, hook_event_name: 'Stop', stop_hook_active: true });
    assert.equal(stop.status, 0);
  });
});
