// No false positives on the design system's own components: Button, Menu and Spinner, their
// sources and stories, with the live data. no-mg-class and prefer-component are off here by design:
// a Magik component is the one place that writes mg-* classes and raw host elements.
import assert from 'node:assert/strict';
import path from 'node:path';
import { it } from 'node:test';
import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { PACKAGE_ROOT } from '../../data.mjs';
import plugin from '../index.mjs';

delete process.env.MAGIK_LINT_DATA;
const OFF = new Set(['no-mg-class', 'prefer-component']);
const FILES = ['Button/Button.tsx', 'Button/Button.stories.tsx', 'Menu/Menu.tsx', 'Menu/Menu.stories.tsx', 'Spinner/Spinner.tsx', 'Spinner/Spinner.stories.tsx'];

it('Button, Menu and Spinner sources and stories are clean', async () => {
  const rules = Object.fromEntries(Object.keys(plugin.rules).filter((r) => !OFF.has(r)).map((r) => [`magik/${r}`, 'error']));
  const eslint = new ESLint({
    cwd: PACKAGE_ROOT,
    overrideConfigFile: true,
    overrideConfig: [{
      files: ['**/*.tsx'],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      linterOptions: { reportUnusedDisableDirectives: 'off' },
      plugins: { magik: plugin },
      rules,
    }],
  });
  const results = await eslint.lintFiles(FILES.map((f) => path.join('src', 'components', f).split(path.sep).join('/')));
  assert.equal(results.length, FILES.length);
  const found = results.flatMap((r) => r.messages.map((m) => `${path.relative(PACKAGE_ROOT, r.filePath)}:${m.line}:${m.column} ${m.ruleId} ${m.message}`));
  assert.deepEqual(found, []);
});
