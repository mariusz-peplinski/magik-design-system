// `magik mcp` end to end through tools/mcp/probe.mjs (a real MCP client over stdio), plus the
// tool modules' definitions.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { INSTRUCTIONS, loadToolModules, MCP_PACKAGES } from '../mcp/server.mjs';
import { FIXTURE, REPO } from './helpers.mjs';

const hasSdk = await import('@modelcontextprotocol/sdk/client/index.js').then(
  () => true,
  () => false,
);

describe('magik mcp', () => {
  test('probe: initialize, tools/list, one call per tool', { skip: hasSdk ? false : '@modelcontextprotocol/sdk is not installed', timeout: 60_000 }, () => {
    const r = spawnSync(process.execPath, [join(REPO, 'tools', 'mcp', 'probe.mjs'), '--json'], { encoding: 'utf8', timeout: 55_000 });
    assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`);
    const report = JSON.parse(r.stdout);
    assert.equal(report.ok, true);
    const names = report.tools.map((t) => t.name);
    for (const n of ['docs-list', 'docs-show', 'docs-show-story', 'magik_nearest_token', 'magik_plan', 'magik_report_gap', 'magik_rules', 'magik_search_tokens']) {
      assert.ok(names.includes(n), `${n} is listed`);
    }
    assert.ok(report.calls.every((c) => c.ok));
    assert.ok(report.definitionTokens.total < 3000, `tool definitions cost ${report.definitionTokens.total} tokens`);
  });

  test('instructions set the order plan -> docs-show -> code -> validate -> gaps', () => {
    const at = ['magik_plan', 'docs-show', 'Write the code', 'magik_validate', 'magik_report_gap'].map((s) => INSTRUCTIONS.indexOf(s));
    assert.ok(at.every((i) => i >= 0));
    assert.deepEqual(at, [...at].sort((a, b) => a - b));
  });

  test('every tool module defines a named tool that says when to use it and names a neighbour', async () => {
    const v = await import('valibot');
    const { openData } = await import('../core/data.mjs');
    const ctx = { v, data: openData(FIXTURE), root: FIXTURE, cwd: FIXTURE, env: {}, version: '0' };
    const names = [];
    for (const { define } of await loadToolModules()) {
      const t = define(ctx);
      names.push(t.name);
      assert.match(t.name, /^magik_[a-z_]+$/);
      assert.ok(t.description.length < 700, `${t.name} description is short`);
      assert.match(t.description, /magik_|docs-show/, `${t.name} names a neighbour tool`);
      assert.equal(typeof t.handler, 'function');
    }
    for (const n of ['magik_nearest_token', 'magik_plan', 'magik_report_gap', 'magik_rules', 'magik_search_tokens']) assert.ok(names.includes(n));
  });

  test('declares the packages it needs', () => {
    assert.deepEqual(MCP_PACKAGES, ['tmcp', '@tmcp/adapter-valibot', '@tmcp/transport-stdio', 'valibot', '@storybook/mcp']);
  });
});
