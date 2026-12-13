// The whole agent-facing build, in order: Storybook build -> manifest -> docs -> check.
//
//   node tools/build/all.mjs                          build Storybook into storybook-static, then the rest
//   option --storybook <dir>                          use (and build into) this folder instead
//   option --skip-storybook                           reuse the built Storybook as it is
//   option --manifest <dir>                           write the manifest here (default manifest/)
//   option --docs <dir>                               write llms.txt, llms-full.txt, docs/react.md here (default: the repo)
//   option --strict                                   fail on check warnings too
//
// MAGIK_SB_ONLY="Button,Menu,Spinner,mdx" limits the Storybook build (see .storybook/main.ts).
// The Storybook tokens pages (npm run storybook:tokens) are not regenerated here: run that first.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { checkManifest, formatReport } from './check.mjs';
import { buildDocs } from './docs.mjs';
import { buildManifest } from './manifest.mjs';
import { REPO, isMain, parseArgv } from './util.mjs';

/** Run `storybook build` with this Node, no shell (Windows-safe). */
export function buildStorybook(outDir, { cwd = REPO, env = process.env } = {}) {
  const require = createRequire(join(cwd, 'package.json'));
  const pkgFile = require.resolve('storybook/package.json');
  const bin = require(pkgFile).bin;
  const binFile = resolve(dirname(pkgFile), typeof bin === 'string' ? bin : (bin.storybook ?? Object.values(bin)[0]));
  const r = spawnSync(process.execPath, [binFile, 'build', '--output-dir', outDir, '--quiet'], { cwd, env, stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`storybook build failed (exit ${r.status ?? r.signal})`);
}

if (isMain(import.meta.url)) {
  const { opts } = parseArgv(process.argv.slice(2), ['skip-storybook', 'strict']);
  const storybook = resolve(String(opts.storybook ?? process.env.MAGIK_STORYBOOK_STATIC ?? join(REPO, 'storybook-static')));
  const manifest = resolve(String(opts.manifest ?? join(REPO, 'manifest')));
  const docsOut = resolve(String(opts.docs ?? REPO));
  const step = (name) => console.log(`\n== ${name}`);
  try {
    if (!opts['skip-storybook']) {
      step(`storybook build -> ${storybook}${process.env.MAGIK_SB_ONLY ? ` (MAGIK_SB_ONLY=${process.env.MAGIK_SB_ONLY})` : ''}`);
      buildStorybook(storybook);
    }
    step(`manifest -> ${manifest}`);
    buildManifest({ storybook, out: manifest });
    step(`docs -> ${docsOut}`);
    buildDocs({ manifest, out: docsOut });
    step('check');
    const result = checkManifest({ manifest });
    console.log(formatReport(result));
    process.exitCode = result.errors.length || (opts.strict && result.warnings.length) ? 1 : 0;
  } catch (e) {
    console.error(`\nmanifest build failed: ${e instanceof Error ? e.message : e}`);
    process.exitCode = 1;
  }
}
