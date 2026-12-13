// Small helpers shared by the build scripts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Repository root (tools/build/../..). */
export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** JSON with two-space indent, LF line ends and a final newline: stable diffs. */
export function writeJson(file, data) {
  writeText(file, `${JSON.stringify(data, null, 2)}\n`);
}

/** Text with LF line ends. */
export function writeText(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text.replace(/\r\n/g, '\n'), 'utf8');
}

export const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/**
 * `--name value` options, `--flag` booleans and positionals.
 * @param {string[]} argv
 * @param {string[]} flags names of the boolean options
 */
export function parseArgv(argv, flags = []) {
  /** @type {Record<string, string | true>} */
  const opts = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split(/=(.*)/s);
      if (v !== undefined) opts[k] = v;
      else if (flags.includes(k)) opts[k] = true;
      else if (i + 1 < argv.length) opts[k] = argv[++i];
      else throw new Error(`Option --${k} needs a value`);
    } else positional.push(a);
  }
  return { opts, positional };
}

/** True when the module with this import.meta.url is the script node was started with. */
export const isMain = (url) => Boolean(process.argv[1]) && url === pathToFileURL(resolve(process.argv[1])).href;
