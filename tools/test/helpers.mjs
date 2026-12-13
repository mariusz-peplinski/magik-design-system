// Shared test helpers: temporary directories, the built Storybook to test against, and an
// in-process run of the CLI with captured output.
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../cli/main.mjs';

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * A package root with the manifest of Button, Menu and Spinner, frozen (see fixtures/refresh.mjs):
 * the unit tests read it, so they do not change when components are added.
 */
export const FIXTURE = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'three');

/** The package root the smoke test reads: MAGIK_TEST_ROOT, else this repository. */
export const LIVE_ROOT = resolve(process.env.MAGIK_TEST_ROOT ?? REPO);

/** A fresh temporary directory, removed after the test. */
export function tempDir(t, prefix = 'magik-test-') {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/**
 * The built Storybook the manifest builder tests read: MAGIK_TEST_STORYBOOK, a restricted build
 * of the three reference components (the tests assert their records):
 *   MAGIK_SB_ONLY="Button,Menu,Spinner,mdx" npx storybook build -o <dir>
 */
export function storybookDir() {
  const env = process.env.MAGIK_TEST_STORYBOOK;
  if (!env) return null;
  const dir = resolve(env);
  return existsSync(join(dir, 'manifests', 'components.json')) ? dir : null;
}

/**
 * Run `magik <argv>` in-process.
 * @param {string[]} argv
 * @param {{ cwd?: string, env?: Record<string, string | undefined>, root?: string }} [options]
 */
export async function runCli(argv, { cwd = REPO, env = {}, root = FIXTURE } = {}) {
  let stdout = '';
  let stderr = '';
  const code = await main(argv, {
    cwd,
    env,
    root,
    stdout: { write: (s) => (stdout += s) },
    stderr: { write: (s) => (stderr += s) },
  });
  return { code, stdout, stderr, json: () => JSON.parse(stdout) };
}
