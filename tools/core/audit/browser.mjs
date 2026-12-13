// Find Playwright and start Chromium for `magik audit` and the reference build. Playwright is not a
// dependency of the package: it is resolved from the consumer project first (`playwright`, then
// `@playwright/test`), then from the package itself (its devDependency, in this repository).
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PKG_ROOT } from '../data.mjs';

/** Missing Playwright or browser: the CLI exits 2 with this message. */
export class EnvironmentError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EnvironmentError';
  }
}

/**
 * Resolve a package from the project first, then from this package.
 * @returns {string | null} the resolved entry file
 */
export function resolveFrom(dirs, name) {
  for (const dir of dirs) {
    try {
      return createRequire(join(dir, 'package.json')).resolve(name);
    } catch {
      /* next */
    }
  }
  return null;
}

/**
 * Chromium of the first Playwright found.
 * @param {string} project
 * @param {{ fallback?: string[] }} [options] fallback: where to look after the project (default: this package)
 * @returns {Promise<{ chromium: any, from: string, file: string }>}
 */
export async function loadPlaywright(project, { fallback = [PKG_ROOT] } = {}) {
  for (const name of ['playwright', '@playwright/test']) {
    const file = resolveFrom([project, ...fallback], name);
    if (!file) continue;
    const mod = await import(pathToFileURL(file).href);
    const chromium = mod.chromium ?? mod.default?.chromium;
    if (chromium) return { chromium, from: name, file };
  }
  throw new EnvironmentError(
    'Playwright is not installed. In your project: `npm i -D playwright` (or @playwright/test), then `npx playwright install chromium`.',
  );
}

/** Launch headless Chromium, or explain how to install it. */
export async function launchChromium(chromium) {
  try {
    return await chromium.launch({ headless: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/Executable doesn't exist|browserType\.launch|install/i.test(msg)) {
      throw new EnvironmentError(`Chromium for Playwright is not installed: run \`npx playwright install chromium\`. (${msg.split('\n')[0]})`);
    }
    throw new EnvironmentError(`Chromium did not start: ${msg.split('\n')[0]}`);
  }
}
