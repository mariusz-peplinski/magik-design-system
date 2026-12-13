// Refresh tools/test/fixtures/three: the manifest of Button, Menu and Spinner, frozen so the unit
// tests do not change when components are added. Only when the manifest schema changes:
//
//   MAGIK_SB_ONLY="Button,Menu,Spinner,mdx" npx storybook build -o <dir>
//   node tools/test/fixtures/refresh.mjs --storybook <dir>
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDocs } from '../../build/docs.mjs';
import { buildManifest } from '../../build/manifest.mjs';
import { parseArgv } from '../../build/util.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const { opts } = parseArgv(process.argv.slice(2));
if (!opts.storybook) {
  console.error('Usage: node tools/test/fixtures/refresh.mjs --storybook <restricted Storybook build>');
  process.exit(2);
}
const target = join(here, 'three', 'manifest');
const tmp = mkdtempSync(join(tmpdir(), 'magik-fixture-'));
try {
  const manifest = join(tmp, 'manifest');
  buildManifest({ storybook: resolve(String(opts.storybook)), out: manifest, quiet: true });
  buildDocs({ manifest, out: tmp, quiet: true });
  rmSync(join(manifest, 'storybook'), { recursive: true, force: true }); // the tests do not read it
  rmSync(target, { recursive: true, force: true });
  cpSync(manifest, target, { recursive: true });
  console.log(`refreshed ${target}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
