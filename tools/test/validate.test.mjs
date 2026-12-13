// magik_validate: snippets and project files, through the tool handler (the stdio round trip is
// tools/test/mcp.test.mjs, which lists every tool).
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import * as v from 'valibot';
import { configDir } from '../core/doctor/engines.mjs';
import define from '../mcp/tools/magik_validate.mjs';
import { makeConsumer, removeConsumer } from './fixtures/doctor/consumer.mjs';
import { REPO } from './helpers.mjs';

const skip = existsSync(join(REPO, 'node_modules', 'oxlint', 'package.json')) && existsSync(join(REPO, 'node_modules', 'stylelint', 'package.json')) ? false : 'oxlint and stylelint are not installed in this repository';

const BAD_TSX = `export function Save() {\n  return <button className="mg-btn mg-btn--primary" style={{ background: '#ff0066' }}>Save 🚀</button>;\n}`;
const GOOD_TSX = `import { Button } from 'magik-design-system/react';\nexport function Save() {\n  return <Button variant="primary">Save</Button>;\n}`;

describe('magik_validate', { skip, timeout: 120_000 }, () => {
  let project;
  let tool;
  before(async () => {
    project = join(mkdtempSync(join(tmpdir(), 'magik-validate-')), 'app');
    await makeConsumer(project, { from: 'bad' });
    tool = define({ v, cwd: project, root: REPO, env: {}, version: '0' });
  });
  after(() => {
    rmSync(configDir(join(project, 'node_modules', 'magik-design-system')), { recursive: true, force: true }); // its generated lint configs
    removeConsumer(project); // the junctions first, never what they point at
    rmSync(join(project, '..'), { recursive: true, force: true });
  });

  const call = async (args) => {
    const parsed = v.parse(tool.schema, args);
    const r = await tool.handler(parsed);
    return r.content[0].text;
  };

  test('definition: name, description, schema', () => {
    assert.equal(tool.name, 'magik_validate');
    assert.ok(tool.description.length < 700);
    assert.match(tool.description, /magik_plan/);
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.throws(() => v.parse(tool.schema, { code: 'x', language: 'html' }));
    assert.throws(() => v.parse(tool.schema, { files: [] }));
  });

  test('a bad tsx snippet: findings with snippet positions and a verdict', async () => {
    const text = await call({ code: BAD_TSX, language: 'tsx' });
    const [verdict, ...lines] = text.split('\n');
    assert.match(verdict, /^\d+ finding\(s\) in the tsx snippet: fix each/);
    for (const rule of ['magik/prefer-component', 'magik/no-mg-class', 'magik/no-raw-color', 'magik/no-emoji-icon']) {
      assert.ok(lines.some((l) => l.startsWith('- snippet:2:') && l.includes(` ${rule}: `)), `${rule}\n${text}`);
    }
  });

  test('a good snippet is clean; a fragment is checked inside a wrapper, lines mapped back', async () => {
    assert.match(await call({ code: GOOD_TSX }), /^Clean: no Magik lint finding in the tsx snippet/);
    // an excerpt: no import, nothing uses it; that is not a finding
    for (const code of ['<Button variant="primary">Save</Button>', 'const save = <Button variant="primary">Save</Button>;']) {
      assert.match(await call({ code }), /^Clean: /, code);
    }
    const frag = await call({ code: `<Button variant="primary">Save</Button>\n<div style={{ color: 'red' }}>x</div>`, language: 'tsx' });
    assert.match(frag, /^1 finding\(s\)/);
    assert.match(frag, /^- snippet:2:\d+ magik\/no-raw-color: /m);
  });

  test('css snippet', async () => {
    const text = await call({ code: '.card {\n  background: #1e1e2e;\n  color: var(--mg-text-primary);\n}', language: 'css' });
    assert.match(text, /^- snippet:2:\d+ magik\/only-tokens: /m);
    assert.match(text, /^- snippet:3:\d+ magik\/known-token: /m);
  });

  test('files of the project (the doctor --file path)', async () => {
    const text = await call({ files: ['src/theme.ts'] });
    assert.match(text, /^3 finding\(s\) in src\/theme\.ts/);
    assert.match(text, /^- src\/theme\.ts:4:13 magik\/no-raw-color: /m);
    await assert.rejects(() => tool.handler({ files: ['src/theme.ts'], code: 'x' }), /not both/);
  });
});
