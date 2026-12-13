// Shared RuleTester set-up. Imported first by every rule test: it pins the data to the frozen
// manifest-shaped copy in lint/test-data (MAGIK_LINT_DATA), so the tests do not move when the
// package gains components, and wires RuleTester to node:test.
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';

const here = path.dirname(fileURLToPath(import.meta.url));
export const TEST_DATA = path.resolve(here, '../../test-data');
process.env.MAGIK_LINT_DATA = TEST_DATA;

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

export const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

/** A test case in a .tsx file. */
export const tsx = (code, extra = {}) => ({ code, filename: 'Component.tsx', ...extra });

/** `n` errors of one messageId. */
export const errs = (messageId, n = 1) => Array.from({ length: n }, () => ({ messageId }));
