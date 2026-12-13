// Magik lint for JS/TS/JSX, written by `magik init --lint` ({{package}} {{version}}); yours now.
// The rules come from the installed package, so they follow its version and CI checks what the
// package says, not a copy an agent can loosen. Add your own rules after the preset; do not
// switch Magik rules off here (CODEOWNERS should cover this file).
// `import { agent } from '{{package}}/oxlint'` is the stricter variant: every warning is an error.
// (.mts, not .ts: without "type": "module" in package.json Node warns about a .ts config.)
import { defineConfig } from 'oxlint';
import magik from '{{package}}/oxlint';

export default defineConfig({
  extends: [magik],
  options: { reportUnusedDisableDirectives: 'error' },
});
