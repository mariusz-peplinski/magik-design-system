// The rule docs do what they say: every example under "## Incorrect" is reported by its rule, every
// example under "## Correct" is not (live data). An example starts at a line in column 0; indented
// lines and lines starting with } or ) continue it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { PACKAGE_ROOT } from '../../data.mjs';
import plugin from '../index.mjs';

delete process.env.MAGIK_LINT_DATA;
const linter = new Linter({ configType: 'flat' });
const run = (rule, code) => linter.verify(code, [{
  files: ['**/*.tsx'],
  languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
  plugins: { magik: plugin },
  rules: { [`magik/${rule}`]: 'error' },
}], 'Doc.tsx');

function examples(md, title) {
  const m = new RegExp(`## ${title}\\n+\`\`\`tsx\\n([\\s\\S]*?)\`\`\``).exec(md);
  assert.ok(m, `no tsx block under "## ${title}"`);
  const out = [];
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    if (/^[\s})]/.test(line) && out.length) out[out.length - 1] += `\n${line}`;
    else out.push(line);
  }
  return out;
}

for (const rule of Object.keys(plugin.rules)) {
  describe(`docs/${rule}.md`, () => {
    const md = fs.readFileSync(path.join(PACKAGE_ROOT, 'lint', 'eslint-plugin', 'docs', `${rule}.md`), 'utf8');
    for (const [title, reported] of [['Incorrect', true], ['Correct', false]]) {
      for (const ex of examples(md, title)) {
        it(`${title}: ${ex.split('\n')[0].slice(0, 90)}`, () => {
          const msgs = run(rule, ex);
          assert.deepEqual(msgs.filter((m) => m.fatal).map((m) => m.message), [], 'parses');
          const hits = msgs.filter((m) => m.ruleId === `magik/${rule}`);
          if (reported) assert.ok(hits.length > 0, 'reported');
          else assert.deepEqual(hits.map((m) => m.message), []);
        });
      }
    }
  });
}
