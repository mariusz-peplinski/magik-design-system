// A consumer project for the doctor tests, built in a temporary directory from lint/fixtures/bad or
// lint/fixtures/good:
//   src/                      the fixture's sources (+ main.tsx with the three documented imports)
//   index.html                <html class="mg">
//   AGENTS.md                 the current Magik block (rendered by magik init's own code)
//   node_modules/magik-design-system   a COPY of this repository's shipped files, with a fresh
//                             manifest/integrity.json (so the tests can edit it: never a link to
//                             the working tree)
//   node_modules/<tool>       directory junctions (no admin rights needed on Windows) to this
//                             repository's node_modules: oxlint, eslint, stylelint, react, ...
import { cpSync, existsSync, mkdirSync, readdirSync, rmdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openData } from '../../../core/data.mjs';
import { computeIntegrity } from '../../../core/doctor/integrity.mjs';

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
export const LINT_DATA = join(REPO, 'lint', 'test-data');

/** What the package copy holds (what npm would install, plus what `magik` needs to run). */
const SHIPPED = ['package.json', 'llms.txt', 'bin', 'css', 'dist', 'js', 'tokens', 'lint', 'manifest', 'scripts/lib', 'tools/core', 'tools/cli', 'tools/mcp', 'tools/templates'];
const NOT_SHIPPED = /[\\/]lint[\\/](fixtures|test-data|test)([\\/]|$)|[\\/]lint[\\/].*[\\/]test([\\/]|$)/;

/** Packages linked from this repository's node_modules (a scope links as a whole). */
const LINKED = ['react', 'react-dom', 'scheduler', 'oxlint', '@oxlint', 'eslint', 'stylelint', 'typescript-eslint', '@typescript-eslint', 'typescript', 'postcss-value-parser', 'postcss-selector-parser'];

/** Copy the shipped files of this repository into `dest` and write its integrity record. */
export function copyPackage(dest) {
  for (const p of SHIPPED) {
    const from = join(REPO, ...p.split('/'));
    if (!existsSync(from)) continue;
    cpSync(from, join(dest, ...p.split('/')), { recursive: true, filter: (src) => !NOT_SHIPPED.test(src.slice(REPO.length)) });
  }
  writeFileSync(join(dest, 'manifest', 'integrity.json'), `${JSON.stringify(computeIntegrity(dest), null, 2)}\n`);
}

/**
 * Build a consumer project.
 * @param {string} dir an empty directory
 * @param {{ from?: 'bad'|'good', agents?: boolean, entry?: boolean, link?: string[] }} [options]
 */
export async function makeConsumer(dir, { from = 'good', agents = true, entry = true, link = LINKED } = {}) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), `${JSON.stringify({ name: `doctor-fixture-${from}`, private: true, type: 'module', dependencies: { 'magik-design-system': '0.0.0-fixture' } }, null, 2)}\n`);
  const src = join(REPO, 'lint', 'fixtures', from, 'src');
  cpSync(src, join(dir, 'src'), { recursive: true });
  if (entry) {
    writeFileSync(
      join(dir, 'src', 'main.tsx'),
      [
        "import 'magik-design-system/dist/magik.css';",
        "import 'magik-design-system';",
        "import { createRoot } from 'react-dom/client';",
        "import { Dashboard } from './Dashboard';",
        '',
        "createRoot(document.getElementById('root')!).render(<Dashboard runs={[]} />);",
        '',
      ].join('\n'),
    );
    writeFileSync(join(dir, 'index.html'), '<!doctype html>\n<html lang="en" class="mg">\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n');
  }
  writeFileSync(join(dir, '.gitignore'), 'node_modules/\n/dist\n*.log\n');
  const nm = join(dir, 'node_modules');
  mkdirSync(nm, { recursive: true });
  const pkg = join(nm, 'magik-design-system');
  copyPackage(pkg);
  for (const name of link) {
    const target = join(REPO, 'node_modules', ...name.split('/'));
    if (!existsSync(target)) continue;
    symlinkSync(target, join(nm, ...name.split('/')), 'junction');
  }
  if (agents) {
    const { renderBlock } = await import('../../../core/init/block.mjs');
    writeFileSync(join(dir, 'AGENTS.md'), `# Fixture project\n\nOwn notes stay above the block.\n\n${renderBlock(openData(pkg))}\n`);
  }
  return { dir, pkg };
}

/** Remove a consumer: junctions first (rmSync never follows them, but be explicit). */
export function removeConsumer(dir) {
  const nm = join(dir, 'node_modules');
  if (existsSync(nm)) {
    for (const e of readdirSync(nm, { withFileTypes: true })) {
      if (!e.isSymbolicLink()) continue;
      try {
        rmdirSync(join(nm, e.name)); // removes the junction itself, never what it points at
      } catch {
        unlinkSync(join(nm, e.name));
      }
    }
  }
  rmSync(dir, { recursive: true, force: true });
}

// node tools/test/fixtures/doctor/consumer.mjs <dir> [bad|good]: build one to look at
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dir, from = 'good'] = process.argv.slice(2);
  if (!dir) {
    console.error('usage: node tools/test/fixtures/doctor/consumer.mjs <empty dir> [bad|good]');
    process.exitCode = 2;
  } else {
    const r = await makeConsumer(resolve(dir), { from });
    console.log(`consumer (${from}) at ${r.dir}`);
  }
}
