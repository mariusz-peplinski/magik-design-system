// Assembles the GitHub Pages site into _site/: the static demo pages as they are, the built
// Storybook under /storybook/, and the files agents read (llms.txt, manifests).
//   npm run build:storybook && node scripts/site-build.mjs
// The demo pages use relative paths (../magik.css, ../js/magik.js, ../docs/screenshots/…), so the
// folders keep their places.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, '_site');
const STORYBOOK = join(ROOT, 'storybook-static');

if (!existsSync(join(STORYBOOK, 'index.html'))) {
  console.error('storybook-static/ is missing: run `npm run build:storybook` first.');
  process.exit(1);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// [source, target, required]
const COPY = [
  ['index.html', 'index.html', true],
  ['magik.css', 'magik.css', true],
  ['demo', 'demo', true],
  ['css', 'css', true],
  ['js', 'js', true],
  ['fonts', 'fonts', true],
  ['dist', 'dist', true],
  ['tokens/tokens.json', 'tokens/tokens.json', true],
  ['tokens/tokens.dtcg.json', 'tokens/tokens.dtcg.json', true],
  ['tokens/tokens.claude.json', 'tokens/tokens.claude.json', true],
  ['docs', 'docs', true],
  // the specimen archive is linked from the README and was served by the branch-based Pages build
  ['archive', 'archive', false],
  ['storybook-static', 'storybook', true],
  // written by the manifest and docs generators
  ['llms.txt', 'llms.txt', false],
  ['llms-full.txt', 'llms-full.txt', false],
  ['manifest', 'manifest', false],
];

const missing = [];
for (const [from, to, required] of COPY) {
  const source = join(ROOT, from);
  if (!existsSync(source)) {
    if (required) missing.push(from);
    else console.warn(`skipped ${from} (not built)`);
    continue;
  }
  cpSync(source, join(OUT, to), { recursive: true });
}
if (missing.length) {
  console.error(`missing: ${missing.join(', ')}`);
  process.exit(1);
}

// Pages runs Jekyll on legacy builds only, but the marker costs nothing and keeps _-prefixed
// Storybook assets served if the source is ever switched back.
writeFileSync(join(OUT, '.nojekyll'), '');
console.log(`_site/ written: demo pages at /, Storybook at /storybook/, manifests at /storybook/manifests/ and /manifest/.`);
