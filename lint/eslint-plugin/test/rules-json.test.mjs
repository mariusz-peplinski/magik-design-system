// lint/rules.json, lint/levels.mjs, the two plugins and manifest/rules.json stay in step; every rule
// has its meta, messages, schema and a doc page.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { PACKAGE_ROOT } from '../../data.mjs';
import { MAGIK_LEVELS } from '../../levels.mjs';
import plugin from '../index.mjs';
import { ruleNames as stylelintRules } from '../../stylelint/plugin.mjs';

const rulesJson = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'lint', 'rules.json'), 'utf8')).rules;
const byId = new Map(rulesJson.map((r) => [r.id, r]));

describe('lint/rules.json', () => {
  it('lists every eslint-plugin rule with the level of lint/levels.mjs', () => {
    for (const id of Object.keys(plugin.rules)) {
      const r = byId.get(`magik/${id}`);
      assert.ok(r, `magik/${id} missing from rules.json`);
      assert.equal(r.level, MAGIK_LEVELS[id], `level of magik/${id}`);
      assert.equal(r.linter, 'oxlint+eslint');
    }
    assert.deepEqual(Object.keys(MAGIK_LEVELS).sort(), Object.keys(plugin.rules).sort());
  });
  it('lists every stylelint rule', () => {
    for (const id of stylelintRules) assert.equal(byId.get(id)?.linter, 'stylelint', id);
  });
  it('has unique ids and the documented fields', () => {
    assert.equal(byId.size, rulesJson.length);
    for (const r of rulesJson) {
      assert.deepEqual(Object.keys(r).sort(), ['enforces', 'fixable', 'id', 'level', 'linter']);
      assert.ok(['error', 'warn'].includes(r.level));
      assert.ok(r.fixable === false || r.fixable === 'suggestion' || r.fixable === true);
      assert.ok(r.enforces.length > 0);
    }
  });
  it('names guideline ids that exist in manifest/rules.json', { skip: !fs.existsSync(path.join(PACKAGE_ROOT, 'manifest', 'rules.json')) && 'no manifest yet' }, () => {
    const ids = new Set(JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'manifest', 'rules.json'), 'utf8')).rules.map((r) => r.id));
    for (const r of rulesJson) for (const e of r.enforces) if (/^(fixed|adjustable|forbidden)\./.test(e)) assert.ok(ids.has(e), `${r.id}: unknown guideline id ${e}`);
  });
  it('marks suggestion-fixable rules the same way the plugin does', () => {
    for (const [id, rule] of Object.entries(plugin.rules)) {
      assert.equal(byId.get(`magik/${id}`).fixable === 'suggestion', Boolean(rule.meta.hasSuggestions), id);
    }
  });
});

describe('lint/oxlint/oxlintrc.example.json', () => {
  it('has the rules and levels of the oxlint preset (the component list of forbid-component-props may lag)', async () => {
    const { magikOxlint, PLUGIN_SPECIFIER } = await import('../../oxlint/preset.mjs');
    const preset = magikOxlint();
    const example = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'lint', 'oxlint', 'oxlintrc.example.json'), 'utf8'));
    const level = (v) => (Array.isArray(v) ? v[0] : v);
    assert.deepEqual(Object.keys(example.rules).sort(), Object.keys(preset.rules).sort());
    for (const [id, v] of Object.entries(preset.rules)) assert.equal(level(example.rules[id]), level(v), id);
    assert.deepEqual(example.jsPlugins, [{ name: 'magik', specifier: PLUGIN_SPECIFIER }]);
    assert.deepEqual(example.plugins, preset.plugins);
    assert.deepEqual(example.options, preset.options);
    for (const r of Object.keys(preset.rules)) if (byId.has(r) || r.startsWith('magik/')) assert.ok(byId.has(r), `${r} missing from rules.json`);
  });
});

describe('eslint-plugin rule metadata', () => {
  for (const [id, rule] of Object.entries(plugin.rules)) {
    it(`${id}: meta with docs, messages, schema; a doc page with Incorrect and Correct`, () => {
      assert.ok(rule.meta.docs.description);
      assert.match(rule.meta.docs.url, new RegExp(`/lint/eslint-plugin/docs/${id}\\.md$`));
      assert.ok(Object.keys(rule.meta.messages).length > 0);
      assert.ok(Array.isArray(rule.meta.schema));
      const doc = fs.readFileSync(path.join(PACKAGE_ROOT, 'lint', 'eslint-plugin', 'docs', `${id}.md`), 'utf8');
      assert.match(doc, /^#+ .*Incorrect/m);
      assert.match(doc, /^#+ .*Correct/m);
    });
  }
});
