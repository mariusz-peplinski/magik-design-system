// Probe `magik mcp`: spawn `node bin/magik.mjs mcp`, initialize, list the tools, call each tool
// once, and print the start time and what the tool definitions cost in context (chars / 4).
// Exits non-zero when a tool is missing or a call fails.
//
//   node tools/mcp/probe.mjs            run in a fresh temporary directory (the gap file goes there)
//   option --cwd <dir>                  the server's working directory
//   option --magik <file>               the bin/magik.mjs to run (default: this package's; e.g. an installed copy)
//   option --full                       print tool results untrimmed
//   option --json                       print the measurements as JSON (for tests)
//
// Needs @modelcontextprotocol/sdk (a devDependency): the probe is a client, not part of `magik`.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const full = args.includes('--full');
const asJson = args.includes('--json');
const ownDir = !option('--cwd');
const cwd = option('--cwd') ? resolve(option('--cwd')) : mkdtempSync(join(tmpdir(), 'magik-probe-'));
// a package.json makes the temporary directory the project root, so the gap file lands in it
if (ownDir) writeFileSync(join(cwd, 'package.json'), '{ "name": "magik-probe", "private": true }\n');

export const STORYBOOK_TOOLS = ['docs-list', 'docs-show', 'docs-show-story'];
export const MAGIK_TOOLS = ['magik_nearest_token', 'magik_plan', 'magik_report_gap', 'magik_rules', 'magik_search_tokens', 'magik_validate'];

/** One call per tool: [name, arguments]. */
const CALLS = [
  ['magik_plan', { intents: ['primary action', 'row actions menu', 'date picker', 'status badge'] }],
  ['docs-list', {}],
  ['docs-show', { id: 'components-button' }],
  ['docs-show-story', { storyId: 'components-button--danger' }],
  ['magik_search_tokens', { terms: ['surface', 'hover'], limit: 3 }],
  ['magik_nearest_token', { value: '#ff0055' }],
  ['magik_rules', { tier: 'fixed', topic: 'Depth' }],
  ['magik_report_gap', { what: 'date picker', context: 'probe run' }],
  ['magik_validate', { code: '<button className="mg-btn">x</button>', language: 'tsx' }],
];

const log = asJson ? () => {} : (...a) => console.log(...a);
const trim = (text, lines = 14) => {
  if (full) return text;
  const all = text.split('\n');
  return all.length <= lines ? text : `${all.slice(0, lines).join('\n')}\n… (${all.length - lines} more lines)`;
};
const tokens = (s) => Math.round(s.length / 4);

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [resolve(option('--magik') ?? join(ROOT, 'bin', 'magik.mjs')), 'mcp'],
  cwd,
  env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'MAGIK_GAPS_FILE')),
  stderr: 'pipe',
});
let stderr = '';
transport.stderr?.on('data', (d) => (stderr += d));

const client = new Client({ name: 'magik-mcp-probe', version: '0.0.0' });
const t0 = performance.now();
let failed = false;
const report = { startMs: 0, listMs: 0, instructionsTokens: 0, tools: [], definitionTokens: { storybook: 0, magik: 0, total: 0 }, calls: [] };
try {
  await client.connect(transport); // initialize + notifications/initialized
  report.startMs = Math.round(performance.now() - t0);
  const server = client.getServerVersion();
  const instructions = client.getInstructions() ?? '';
  report.instructionsTokens = tokens(instructions);
  log(`# initialize: ${server?.name} ${server?.version}, ${report.startMs} ms from spawn (cwd ${cwd})`);
  log(`instructions: ${instructions.length} chars ≈ ${report.instructionsTokens} tokens`);

  const t1 = performance.now();
  const { tools } = await client.listTools();
  report.listMs = Math.round(performance.now() - t1);
  log(`\n# tools/list: ${tools.length} tools (${report.listMs} ms)`);
  for (const t of tools) {
    const cost = tokens(JSON.stringify(t));
    const side = STORYBOOK_TOOLS.includes(t.name) ? 'storybook' : 'magik';
    report.definitionTokens[side] += cost;
    report.definitionTokens.total += cost;
    report.tools.push({ name: t.name, tokens: cost });
    log(`- ${t.name}(${Object.keys(t.inputSchema?.properties ?? {}).join(', ')}) ≈ ${cost} tokens: ${(t.description ?? '').split('\n')[0].slice(0, 100)}…`);
  }
  const d = report.definitionTokens;
  log(`definition cost (JSON of each tool / 4): Storybook ${d.storybook}, Magik ${d.magik}, total ${d.total} tokens; with instructions ${d.total + report.instructionsTokens}`);
  const missing = [...STORYBOOK_TOOLS, ...MAGIK_TOOLS].filter((n) => !tools.some((t) => t.name === n));
  if (missing.length) {
    failed = true;
    log(`MISSING TOOLS: ${missing.join(', ')}`);
  }

  for (const [name, input] of CALLS) {
    const t2 = performance.now();
    const result = await client.callTool({ name, arguments: input });
    const ms = Math.round(performance.now() - t2);
    const text = (result.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
    const ok = !result.isError && text.length > 0;
    if (!ok) failed = true;
    report.calls.push({ name, ok, ms, tokens: tokens(text) });
    log(`\n# ${name} ${JSON.stringify(input)} -> ${ok ? 'ok' : 'ERROR'} (${ms} ms, ≈ ${tokens(text)} tokens)`);
    log(trim(text));
  }
  try {
    const gaps = readFileSync(join(cwd, 'MAGIK-GAPS.md'), 'utf8');
    log(`\n# MAGIK-GAPS.md in ${cwd}: ${gaps.split('\n').length} lines`);
  } catch {
    failed = true;
    log('\nMAGIK-GAPS.md was not written');
  }
} catch (err) {
  failed = true;
  console.error(`probe failed: ${err instanceof Error ? err.message : err}`);
} finally {
  await client.close().catch(() => {});
  if (stderr.trim()) log(`\n# server stderr\n${stderr.trim()}`);
  if (ownDir) rmSync(cwd, { recursive: true, force: true });
}
report.ok = !failed;
if (asJson) console.log(JSON.stringify(report, null, 2));
else log(`\n${failed ? 'FAILED' : 'OK'}`);
process.exitCode = failed ? 1 : 0;
