#!/usr/bin/env node
// Magik Design System: build the React layer, src/ -> dist/react/ (ESM .js + .d.ts, one file per
// source module, no bundling). `npm run build:react`.
//
// The tool is TypeScript 7's own `tsc` (package @typescript/native): it emits both the JavaScript
// and the declarations and keeps 'use client' directives. Sources import './Button.js' (for
// Button.tsx), so the output is valid ESM as emitted. vite-plugin-dts and tsup's dts step need the TypeScript compiler API, which
// TypeScript 7 no longer ships. The components import no CSS or assets, so nothing needs a bundler.
//
// Only dist/react/ is emptied: dist/magik.css and dist/magik.min.css are built by build-dist.mjs.
// dist/react/package.json marks the folder as ESM, because the package root has no "type".
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = resolve(ROOT, 'dist', 'react');
const require = createRequire(import.meta.url);
const TSC = resolve(dirname(require.resolve('@typescript/native/package.json')), 'bin', 'tsc');

rmSync(OUT, { recursive: true, force: true });
const run = spawnSync(process.execPath, [TSC, '-p', resolve(ROOT, 'tsconfig.build.json')], { stdio: 'inherit' });
if (run.status !== 0) process.exit(run.status ?? 1);
if (!existsSync(resolve(OUT, 'index.js'))) {
  console.error('dist/react/index.js was not written');
  process.exit(1);
}
writeFileSync(resolve(OUT, 'package.json'), JSON.stringify({ type: 'module', sideEffects: false }, null, 2) + '\n');
console.log('dist/react written (ESM + .d.ts)');
